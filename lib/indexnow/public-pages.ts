import { parse } from "node-html-parser";
import { siteUrl } from "../publisher";
import { fingerprint, type Snapshot } from "./protocol";

// These pages publish from the website repository rather than a CMS record.
const paths = ["/about", "/advertise", "/contact", "/contribute", "/editorial-standards", "/events/gcps", "/newsletter", "/privacy"];

export async function publicPageInventory(): Promise<Snapshot> {
  const pages: Snapshot = {};
  await Promise.all(paths.map(async path => {
    const url = siteUrl + path;
    const response = await fetch(url, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(12000) });
    if ([301, 308, 404, 410].includes(response.status)) return;
    if (response.status !== 200 || response.headers.has("x-vercel-mitigated"))
      throw new Error("Could not read published page " + path);

    const html = parse(await response.text());
    const content = (selector: string) => html.querySelector(selector)?.getAttribute("content") || "";
    const robots = [response.headers.get("x-robots-tag"), content('meta[name="robots"]')].join(" ");
    const canonical = html.querySelector('link[rel="canonical"]')?.getAttribute("href");
    if (/\b(noindex|none)\b/i.test(robots) || (canonical && new URL(canonical, url).href !== url)) return;
    const main = html.querySelector("main");
    if (!main?.querySelector("h1")) throw new Error("Missing published content at " + path);
    for (const tag of main.querySelectorAll("script,style,template,noscript")) tag.remove();
    pages[path] = fingerprint([
      html.querySelector("title")?.text, content('meta[name="description"]'),
      content('meta[property="og:title"]'), content('meta[property="og:description"]'), content('meta[property="og:image"]'),
      main.structuredText.replace(/\s+/g, " ").trim(), main.querySelectorAll("a[href]").map(a => a.getAttribute("href")),
    ]);
  }));
  return pages;
}
