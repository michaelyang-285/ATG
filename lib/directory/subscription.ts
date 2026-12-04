import type Stripe from "stripe";
import { db } from "@/lib/directory/server";
import { paidDirectoryPeriodEnd } from "./subscription-period";
import { notifySubmission } from "@/lib/submission-alerts";

function stripeId(value: string | { id: string } | null) {
  return typeof value === "string" ? value : value?.id;
}

type CheckoutMatch = { id: string; listingId: string; ownerId?: string };

// A paid Checkout Session or a signed invoice.paid event proves which invoice was paid.
// Reading the subscription without expanding invoices keeps the production key narrowly scoped.
export async function confirmDirectoryCheckout(stripe: Stripe, session: Stripe.Checkout.Session, listingId: string, ownerId?: string) {
  const subscriptionId = stripeId(session.subscription);
  if (session.mode !== "subscription" || session.status !== "complete" || session.payment_status !== "paid" ||
      session.client_reference_id !== listingId || !subscriptionId || !stripeId(session.invoice)) return false;
  const sub = await stripe.subscriptions.retrieve(subscriptionId);
  return syncDirectorySubscription(sub, stripeId(session.invoice), { id: session.id, listingId, ownerId });
}

export async function syncDirectorySubscription(sub: Stripe.Subscription, paidInvoiceId?: string, checkout?: CheckoutMatch) {
  const id = sub.metadata.directory_entry;
  if (!id || sub.metadata.plan !== "atg_annual" || (checkout && checkout.listingId !== id)) return false;
  const table = db().from("directory_entries");
  if (!checkout && ["canceled", "incomplete_expired", "unpaid"].includes(sub.status)) {
    const cleared = await table.update({
      subscription_id: null, billing_customer: null, premium_until: null, checkout_session: null,
    }).eq("id", id).eq("subscription_id", sub.id);
    if (cleared.error) throw cleared.error;
    return false;
  }
  const paidUntil = paidDirectoryPeriodEnd(sub, paidInvoiceId);
  if (!paidUntil) return false;
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  let update = table.update({
    subscription_id: sub.id, billing_customer: customerId, premium_until: paidUntil,
  }).eq("id", id).or("subscription_id.is.null,subscription_id.eq." + sub.id);
  update = update.or("premium_until.is.null,premium_until.lte." + paidUntil);
  if (checkout) update = update.eq("checkout_session", checkout.id);
  if (checkout?.ownerId) update = update.eq("owner_id", checkout.ownerId);
  const saved = await update.select("id").maybeSingle();
  if (saved.error) throw saved.error;
  if (!saved.data) return false;
  const queued = await table.update({ status: "review" }).eq("id", id).eq("subscription_id", sub.id)
    .eq("status", "unpaid").eq("contact->>tier", "paid").is("contact->>onboarding", null).select("id").maybeSingle();
  if (queued.error) throw queued.error;
  if (queued.data) await notifySubmission("profile", id);
  return true;
}
