import { randomUUID } from "node:crypto";
import { db } from "@/lib/directory/server";
import { libraryInventory, publicationInventory } from "@/lib/indexnow/inventory";
import { publicPageInventory } from "@/lib/indexnow/public-pages";
import { applyChanges, changedPaths, submitChanges, type Snapshot } from "@/lib/indexnow/protocol";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const inventories = { publication: publicationInventory, library: libraryInventory, pages: publicPageInventory };

async function sync(source: keyof typeof inventories) {
  const table = db().from("indexnow_sync_state");
  const lease = randomUUID();
  const now = Date.now();
  const { data, error } = await table.update({
    lease, available_at: new Date(now + 120_000).toISOString(),
  }).eq("source", source).lte("available_at", new Date(now).toISOString()).select("snapshot").maybeSingle();
  if (error) throw error;
  if (!data) return { source, skipped: true };

  const previous: Snapshot | null = data.snapshot;
  const current = await inventories[source](previous || {});
  // Establish a baseline on installation. Carry unsubmitted changes forward after a full batch.
  const paths = previous ? changedPaths(previous, current).slice(0, 10000) : [];
  const status = paths.length ? await submitChanges(paths) : null;
  const checked = new Date();
  const result = await table.update({
    ...(previous === null || paths.length ? { snapshot: previous ? applyChanges(previous, current, paths) : current } : {}),
    ...(status ? { last_submitted_at: checked, last_http_status: status, last_batch_size: paths.length } : {}),
    last_checked_at: checked, lease: null,
    available_at: new Date(checked.getTime() + (source === "publication" ? 0 : 55 * 60_000)),
  }).eq("source", source).eq("lease", lease).select("source").single();
  if (result.error) throw result.error;
  return { source, tracked: Object.keys(current).length, submitted: paths.length, status };
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret) return new Response(null, { status: 401 });
  if (process.env.VERCEL_ENV !== "production") return new Response(null, { status: 404 });
  const results = await Promise.allSettled([sync("publication"), sync("library"), sync("pages")]);
  for (const r of results) if (r.status === "rejected") console.error("IndexNow sync failed", r.reason?.message);
  return Response.json(results.map(r => r.status === "fulfilled" ? r.value : { error: "Sync failed" }), {
    status: results.every(r => r.status === "fulfilled") ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
