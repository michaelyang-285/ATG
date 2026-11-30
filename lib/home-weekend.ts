import { calendar, occurrencePath, type EventOccurrence } from "./events";
import { localClock, shift, zone } from "./event-time";
import { enrich, libraryEventPath, libraryFeed, type Listing } from "./library-events";
import { cities } from "./gwinnett";

type Preview = { title: string; day: string; time: string; place: string; price: string; href: string };
type Candidate = Preview & { library?: Listing };
const clock = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" });

export function shortPrice(event: EventOccurrence) {
  const label = (event.priceLabel || "").trim();
  if (event.cost === "free" || (event.cost !== "paid" && (event.price === 0 || /^(free|\$0(?:\.00)?)$/i.test(label)))) return "Free";
  if (label) {
    if (label.length <= 24) return label;
    const adult = label.match(/\badults?\s*:?\s*(\$\d+(?:\.\d{2})?)/i);
    if (adult) return "Adults " + adult[1];
  }
  if (typeof event.price === "number" && event.price > 0) return "$" + event.price;
  if (event.cost === "paid") return "Paid";
  return label ? "See pricing" : "";
}

// Assign distinct events across the three days. A multi-day pick can move to
// another day if it is the only option there.
export function pickDays(days: Candidate[][]) {
  const chosen = new Map<number, Candidate>();
  const used = new Map<string, number>();
  function assign(day: number, visited: Set<string>): boolean {
    for (const event of days[day]) {
      const key = event.title.trim().toLowerCase();
      if (visited.has(key)) continue;
      visited.add(key);
      const previous = used.get(key);
      if (previous === undefined || assign(previous, visited)) {
        chosen.set(day, event);
        used.set(key, day);
        return true;
      }
    }
    return false;
  }
  for (let day = days.length - 1; day >= 0; day--) assign(day, new Set());
  return days.flatMap((_, day) => chosen.has(day) ? [chosen.get(day)!] : []);
}

export async function homeWeekend(friday: string, sunday: string) {
  const [events, library] = await Promise.all([
    calendar(friday, sunday).catch(() => []),
    libraryFeed().catch(() => null),
  ]);
  const days = [friday, shift(friday, 1), sunday].map(day => {
    const options: Candidate[] = [];
    const ongoing: Candidate[] = [];
    for (const event of events) {
      const end = localClock(event.endsAt || event.startsAt).slice(0, 10);
      if (event.outsideGwinnett || event.day > day || end < day) continue;
      const list = event.day === day ? options : ongoing;
      list.push({ title: event.title, day, time: day === event.day ? clock.format(new Date(event.startsAt)) : "See hours",
        place: event.city || event.neighborhood || event.venue || "", price: shortPrice(event), href: occurrencePath(event) });
    }
    for (const entry of library?.events || []) {
      if (entry.day === day) options.push({ title: entry.title, day, time: entry.time, place: "", price: "", href: entry.url, library: entry });
    }
    return [...options, ...ongoing];
  });
  return Promise.all(pickDays(days).map(async (event): Promise<Preview> => {
    if (!event.library) return event;
    const program = await enrich(event.library);
    const place = cities.find(city => (program.address || program.branch).toLowerCase().includes(city.toLowerCase()));
    return { ...event, href: libraryEventPath(program), place: place || program.branch || "Gwinnett County Public Library" };
  }));
}
