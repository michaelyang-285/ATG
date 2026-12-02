import { createHash } from "node:crypto";
import { siteUrl } from "../publisher";

export const key = "4e786a21db57c7fbc871ad617cc7d036";
export type Snapshot = Record<string, string>;

// Sort object fields so equivalent JSON from different source reads hashes identically.
export function fingerprint(value: unknown) {
  const json = JSON.stringify(value, (_, v) => v && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  return createHash("sha256").update(json).digest("hex");
}

export function changedPaths(previous: Snapshot, current: Snapshot) {
  return Array.from(new Set([...Object.keys(previous), ...Object.keys(current)]))
    .filter(path => previous[path] !== current[path]);
}

export function applyChanges(previous: Snapshot, current: Snapshot, paths: string[]) {
  const saved = { ...previous };
  for (const path of paths) {
    if (path in current) saved[path] = current[path];
    else delete saved[path];
  }
  return saved;
}

export async function submitChanges(paths: string[]) {
  if (!paths.length || paths.length > 10000) throw new Error("Invalid IndexNow batch size");
  const urlList = paths.map(path => {
    const url = new URL(path, siteUrl);
    if (url.origin !== siteUrl || url.pathname + url.search !== path || url.hash)
      throw new Error("Invalid IndexNow path");
    return url.href;
  });
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(siteUrl).host, key, keyLocation: siteUrl + "/" + key + ".txt", urlList }),
  });
  if (response.status !== 200 && response.status !== 202)
    throw new Error("IndexNow returned HTTP " + response.status);
  return response.status;
}
