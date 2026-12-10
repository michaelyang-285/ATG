import type Stripe from "stripe";
import { directoryItem, directoryStream } from "./ga4-plan";

export function attributionMetadata(input: unknown): Record<string, string> {
  const ids = input as { client?: unknown; session?: unknown } | null;
  if (typeof ids?.client !== "string" || !/^\d{1,15}\.\d{1,15}$/.test(ids.client)) return {};
  const metadata: Record<string, string> = { ga_client_id: ids.client };
  if (typeof ids.session === "string" && /^\d{1,12}$/.test(ids.session)) metadata.ga_session_id = ids.session;
  return metadata;
}

export async function reportDirectoryInvoice(invoice: Stripe.Invoice, metadata: Stripe.Metadata) {
  if (!invoice.livemode || invoice.status !== "paid" || invoice.amount_paid <= 0 ||
      invoice.currency !== "usd" || metadata.plan !== "atg_annual" || !metadata.directory_entry ||
      !metadata.ga_client_id) return;
  const first = invoice.billing_reason === "subscription_create";
  if (!first && invoice.billing_reason !== "subscription_cycle") return;
  const value = invoice.amount_paid / 100;
  const variant = first ? "first_payment" : "renewal";
  const paidAt = invoice.status_transitions?.paid_at;
  const secret = process.env.GA4_MEASUREMENT_PROTOCOL_SECRET;
  if (!secret) throw new Error("GA4 directory purchase reporting is unconfigured");
  const endpoint = new URL("https://www.google-analytics.com/mp/collect");
  endpoint.searchParams.set("measurement_id", directoryStream);
  endpoint.searchParams.set("api_secret", secret);
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(4000),
    body: JSON.stringify({
      client_id: metadata.ga_client_id,
      ...(paidAt ? { timestamp_micros: paidAt * 1000000 } : {}),
      events: [{ name: "purchase", params: {
        transaction_id: invoice.id, currency: "USD", value, payment_type: variant,
        ...(first && metadata.ga_session_id ? { session_id: Number(metadata.ga_session_id), engagement_time_msec: 1 } : {}),
        items: [directoryItem(value, variant)],
      } }],
    }),
  });
  if (!response.ok) throw new Error("GA4 purchase delivery returned HTTP " + response.status);
}
