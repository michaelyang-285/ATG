import type Stripe from "stripe";

// A paid checkout from an earlier year cannot activate a later unpaid renewal.
export function paidDirectoryPeriodEnd(sub: Stripe.Subscription, paidInvoiceId?: string) {
  const invoiceId = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id;
  if (sub.status !== "active" || !paidInvoiceId || invoiceId !== paidInvoiceId ||
      sub.metadata.plan !== "atg_annual" || !sub.metadata.directory_entry) return null;

  const item = sub.items.data.find(({ price }) =>
    price.currency === "usd" && (price.unit_amount === 1200 || price.unit_amount === 900) &&
    price.recurring?.interval === "year" && price.recurring.interval_count === 1
  );
  if (!item || !Number.isFinite(item.current_period_end) || item.current_period_end * 1000 <= Date.now()) return null;
  return new Date(item.current_period_end * 1000).toISOString();
}
