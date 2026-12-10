import { reportDirectoryInvoice } from "@/lib/directory/ga4-purchase";
import { notifySubmission } from "@/lib/submission-alerts";
import Stripe from "stripe";
import { confirmDirectoryCheckout, syncDirectorySubscription } from "@/lib/directory/subscription";
import { db, respond, Failure } from "@/lib/directory/server";
export function POST(req: Request) {
  return respond(async () => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        await req.text(),
        req.headers.get("stripe-signature") || "",
        process.env.STRIPE_DIRECTORY_WEBHOOK_SECRET!,
      );
    } catch {
      throw new Failure(400, "Invalid signature.");
    }
    if (event.type === "checkout.session.completed") {
      const s = event.data.object,
        id = s.metadata?.directory_entry;
      if (
        id &&
        id === s.client_reference_id &&
        s.mode === "payment" &&
        (s.payment_status === "paid" || (s.amount_total === 0 && s.payment_status === "no_payment_required")) &&
        s.currency === "usd" &&
        s.amount_subtotal === 300 && s.amount_total !== null &&
        s.amount_total >= 0 && s.amount_total === 300 - (s.total_details?.amount_discount ?? 0)
      ) {
        const { error } = await db()
          .from("directory_entries")
          .update({ status: "review", paid_session: s.id })
          .eq("id", id)
          .is("paid_session", null);
        if (error) throw error;
        await notifySubmission("profile", id);
      }
    }
    try {
      if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
        const session = event.data.object;
        if (session.mode === "subscription" && session.client_reference_id)
          await confirmDirectoryCheckout(stripe, session, session.client_reference_id);
      } else if (event.type === "invoice.paid") {
        const invoice = event.data.object;
        const sub = invoice.parent?.subscription_details?.subscription;
        if (sub && invoice.status === "paid") {
          const current = await stripe.subscriptions.retrieve(typeof sub === "string" ? sub : sub.id);
          await syncDirectorySubscription(current, invoice.id);
          await reportDirectoryInvoice(invoice, current.metadata);
        }
      } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
        const subscription = event.data.object;
        if (subscription.metadata.plan === "atg_annual") {
          const current = await stripe.subscriptions.retrieve(subscription.id);
          await syncDirectorySubscription(current);
        }
      }
    } catch (error) {
      // Record the provider error code without customer details, keys or request payloads.
      console.error("Directory billing notification failed", event.type, event.id,
        error && typeof error === "object" && "code" in error ? error.code : "unknown");
      throw error;
    }
    return { ok: true };
  });
}
