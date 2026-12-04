import Stripe from "stripe";
import { db } from "@/lib/directory/server";
import { confirmDirectoryCheckout } from "@/lib/directory/subscription";
import { hasActiveDirectoryPlan } from "@/lib/directory/paid-status";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Recover recent purchases even if the owner closed the tab and a webhook was missed.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 401 });
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 404 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const table = db().from("directory_entries");
  let recovered = 0;
  let failed = 0;
  for await (const session of stripe.checkout.sessions.list({
    status: "complete", created: { gte: Math.floor(Date.now() / 1000) - 7 * 86400 }, limit: 100,
  })) {
    const id = session.client_reference_id;
    if (!id || session.mode !== "subscription" || session.payment_status !== "paid") continue;
    try {
      const {data, error} = await table.select("id,premium_until").eq("checkout_session", session.id).maybeSingle();
      if (error) throw error;
      if (data?.id === id && !hasActiveDirectoryPlan(data.premium_until) &&
          await confirmDirectoryCheckout(stripe, session, id)) recovered++;
    } catch (error) {
      failed++;
      console.error("Directory checkout recovery failed", id,
        error && typeof error === "object" && "code" in error ? error.code : "unknown");
    }
  }
  return Response.json({ recovered, failed }, { status: failed ? 503 : 200 });
}
