import { localClock, shift } from "./event-time";
import { cities } from "./gwinnett";

import baseline from "./library-calendar-baseline.json";

const savedSessions = new Map(baseline.sessions.map(row => [row.id, row]));
const canceledStarts: Record<string, string> = baseline.canceled;

export const libraryPath = "/events/gwinnett-libraries";
export const libraryCalendar = "https://gwinnettpl.libnet.info/events";
const host = "https://gwinnettpl.libnet.info";
const filters = { location: ["all"], ages: ["all"], types: ["all"], tags: [], term: "", days: 1 };
const feed = host + "/feeds?data=" + encodeURIComponent(Buffer.from(JSON.stringify({ feedType: "rss", filters })).toString("base64"));

function plain(s: string) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g," ").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
}
function field(xml: string, name: string) {
  return plain(xml.match(new RegExp("<"+name+">([\\s\\S]*?)</"+name+">"))?.[1] || "");
}
async function source(url: string) {
  const r = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error("Library source unavailable");
  return r.text();
}
export async function libraryFeed() {
  const today = localClock(Date.now()).slice(0, 10);
  const saved = baseline.sessions.filter(row => row.start.slice(0, 10) >= today);
  let xml = "";
  try {
    const response = await source(feed);
    if (!response.includes("</channel>")) throw new Error("Incomplete library feed");
    xml = response;
  } catch (error) {
    if (!saved.length) throw error;
  }
  const events = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g)).flatMap(([,item]) => {
    const url = field(item,"link");
    const id = url.match(/^https:\/\/gwinnettpl\.libnet\.info\/event\/(\d+)$/)?.[1];
    const stamp = Date.parse(field(item,"pubDate"));
    if (!id || !Number.isFinite(stamp)) return [];
    // Communico writes the local wall clock into the RSS +0000 field.
    const start = new Date(stamp).toISOString().slice(0,16);
    const time = field(item,"description").match(/\b\d{1,2}:\d{2}[ap]m\s*-\s*\d{1,2}:\d{2}[ap]m/i)?.[0];
    return [{ id, url, start, day:start.slice(0,10), time:time || start.slice(11), title:field(item,"title"), description:field(item,"content:encoded") }];
  });
  // Keep the last reconciled sessions when the RSS horizon contracts.
  // Live records replace saved sessions by official ID, including moves.
  const byId = new Map(saved.map(row => [row.id, {
    id: row.id, title: row.title, start: row.start, time: row.time,
    day: row.start.slice(0, 10), url: host + "/event/" + row.id, description: "",
  }]));
  for (const event of events) {
    if (canceledStarts[event.id] !== event.start) byId.set(event.id, event);
  }
  return { events: Array.from(byId.values()).sort((a,b)=>a.start.localeCompare(b.start)), updated: field(xml.split("<item>")[0],"lastBuildDate") };
}
export type Listing = Awaited<ReturnType<typeof libraryFeed>>["events"][number];
export async function enrich(event: Listing) {
  let branch = "", address = "";
  const ages: string[] = [];
  try {
    const html = await source(event.url);
    for (const [,href,inner] of Array.from(html.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi))) {
      const label = plain(inner);
      if (href.endsWith("#branch") && /\w/.test(label)) branch = label;
      if (/\/events\?a=/.test(href) && label && !ages.includes(label)) ages.push(label);
      if (/maps\.google\.com/.test(href) && /\d.*\w/.test(label) && !address) address = label;
    }
  } catch { /* Keep the official event link available during a detail-page outage. */ }
  const saved = savedSessions.get(event.id);
  if (saved && saved.start === event.start) {
    if (!branch) branch = saved.branch;
    if (!ages.length) ages.push(...saved.ages);
  }
  const tags = new Set<string>();
  for (const age of ages) {
    if (/\b(kids|children|tweens|preschool|baby|toddlers?)\b/i.test(age) || Number(age.match(/ages?\s+(\d+)/i)?.[1] ?? 99) < 13) tags.add("Kids");
    if (/teen|ages?\s+1[3-7]/i.test(age)) tags.add("Teens");
    if (/adult|senior|ages?\s+(18|19|[2-9]\d)/i.test(age)) tags.add("Adults");
    if (/all ages/i.test(age)) tags.add("All ages");
  }
  return {...event,branch,address,ages,tags:Array.from(tags)};
}
// Match the mailing city immediately before the state and ZIP. A street such as
// Buford Highway can name a different city from the branch it serves.
export function libraryCity(address: string, branch: string) {
  const locality = address.replace(/,?\s+(?:GA|Georgia)\b.*$/i, "").trim().replace(/,$/, "");
  const city = cities.find(c => locality.toLowerCase() === c.toLowerCase() ||
    locality.toLowerCase().endsWith(" " + c.toLowerCase()) || locality.toLowerCase().endsWith("," + c.toLowerCase()));
  if (city) return city;
  const name = branch.replace(/\s+branch$/i, "").trim();
  const branchCities: Record<string,string> = {
    "Buford-Sugar Hill":"Buford", "Centerville":"Snellville", "Collins Hill":"Lawrenceville",
    "Five Forks":"Lawrenceville", "Hamilton Mill":"Dacula", "Lawrenceville Hooper-Renwick":"Lawrenceville", "Mountain Park":"Lilburn",
  };
  return branchCities[name] || cities.find(c => c.toLowerCase() === name.toLowerCase()) || "";
}

export function libraryProgramIsFree(event: Pick<Listing,"title"|"description">) {
  const text = event.title + " " + event.description;
  // GCPL's classes and general programming are free. Ticketed and special
  // programs can have their own terms, so only identify recognized series or
  // listings with an explicit admission statement.
  if (/\$\s*\d|\b(?:fundraiser|fundraising|purchase required|ticketed|materials? fee|admission fee|paid admission)\b/i.test(text)) return false;
  return /\b(?:free admission|free to attend|no cost to attend|free (?:event|program|class|workshop))\b/i.test(text)
    || /^(?:early learning|learning labs|book club|culinary arts|stem|finance & budget|gaming)\s*[|:–-]/i.test(event.title);
}

export async function libraryAgenda() {
  const {events,updated} = await libraryFeed();
  const today = localClock(Date.now()).slice(0,10);
  const thisEnd = shift(today,6-new Date(today).getUTCDay());
  const nextEnd = shift(thisEnd,7);
  const laterStart = shift(nextEnd,1);
  const monthEnd = new Date(laterStart);
  monthEnd.setUTCMonth(monthEnd.getUTCMonth()+1,0);
  const to = monthEnd.toISOString().slice(0,10);
  const selected = events.filter(e=>e.day>=today && e.day<=to);
  const rows: Awaited<ReturnType<typeof enrich>>[] = [];
  for(let i=0;i<selected.length;i+=12) rows.push(...await Promise.all(selected.slice(i,i+12).map(enrich)));
  return {rows,updated,thisEnd,nextEnd,laterStart};
}
export function dayLabel(day:string) {
  return new Date(day+"T12:00:00Z").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",timeZone:"UTC"});
}
export function jsonLd(data:unknown) {return JSON.stringify(data).replace(/</g,"\\u003c");}

function slugPart(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function libraryEventPath(event: Listing & { branch: string }) {
  const branch = slugPart(event.branch.replace(/\s+branch$/i, "")) || "library";
  return `${libraryPath}/${branch}/${slugPart(event.title) || "event"}-${event.day}-${event.id}`;
}
