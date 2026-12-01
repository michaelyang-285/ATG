import { cache } from "react";
import { calendar, occurrencePath, type EventOccurrence } from "./events";
import { localClock, shift, zone } from "./event-time";
import {
  enrich,
  libraryCity,
  libraryEventPath,
  libraryFeed,
  libraryPath,
  libraryProgramIsFree,
} from "./library-events";
import { shortPrice } from "./home-weekend";
import { imageUrl } from "./publication";

export function weekend(now = Date.now()) {
  const today = localClock(now).slice(0, 10);
  const weekday = new Date(today).getUTCDay() || 7;
  const friday = shift(today, 5 - weekday);
  return { friday, sunday: shift(friday, 2) };
}

type Photo = { src: string; alt: string };
export type WeekendSession = {
  key: string;
  series: string;
  title: string;
  href: string;
  day: string;
  start: string;
  time: string;
  city: string;
  venue: string;
  price: string;
  free: boolean;
  family: boolean;
  summary: string;
  photo?: Photo;
};
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: zone,
  hour: "numeric",
  minute: "2-digit",
});

function programTime(range: string, start: string) {
  const parts = range.match(/(\d{1,2}:\d{2})\s*(am|pm)/gi);
  if (parts?.length)
    return parts
      .map((t) => t.replace(/\s*(am|pm)/i, (_, p: string) => " " + p.toUpperCase()))
      .join(" – ");
  const hour = Number(start.slice(11, 13));
  return (hour % 12 || 12) + ":" + start.slice(14, 16) + (hour < 12 ? " AM" : " PM");
}

function eventSessions(e: EventOccurrence, friday: string, sunday: string): WeekendSession[] {
  const end = localClock(e.endsAt || e.startsAt).slice(0, 10);
  const sameDay = end === e.day;
  const family =
    (e.eventFormats || []).some((tag) =>
      /^(family(?:[ -]friendly)?|all[ -]ages|kids|children)$/i.test(tag),
    ) || /\b(?:family[- ]friendly|all[- ]ages|whole family|for families)\b/i.test(e.summary || "");
  const image = imageUrl(e.image, 1200, 630, "jpg");
  const price = shortPrice(e);
  const fromPrice = e.priceLabel?.match(/^from\s+\$[\d,.]+(?: per (?:vehicle|person))?/i)?.[0];
  const rows: WeekendSession[] = [];
  for (
    let day = e.day < friday ? friday : e.day;
    day <= end && day <= sunday;
    day = shift(day, 1)
  ) {
    const first = day === e.day;
    const times = sameDay || first ? [clock.format(new Date(e.startsAt))] : [];
    if (sameDay && e.endsAt && e.endsAt !== e.startsAt)
      times.push(clock.format(new Date(e.endsAt)));
    const series = [
      e.title,
      e.venue || e.street,
      e.city || e.neighborhood,
      e.url || e.organizer || e._id,
    ].join("|");
    rows.push({
      key: e._id + "/" + e.startsAt + "/" + day,
      series,
      title: e.title,
      href: occurrencePath(e),
      day,
      start: day + (first ? localClock(e.startsAt).slice(10) : "T00:00"),
      time: times.length ? times.join(" – ") : "Check venue hours",
      city: e.city || e.neighborhood || "",
      venue: e.venue || "",
      price: fromPrice || price,
      free: price === "Free",
      family,
      summary: e.summary || "",
      photo: image ? { src: image, alt: e.image?.alt || e.title } : undefined,
    });
  }
  return rows;
}

export const weekendListings = cache(async (friday: string, sunday: string) => {
  const [events, library] = await Promise.allSettled([calendar(friday, sunday), libraryFeed()]);
  const rows = (events.status === "fulfilled" ? events.value : [])
    .filter((e) => !e.outsideGwinnett)
    .flatMap((e) => eventSessions(e, friday, sunday));
  const selected =
    library.status === "fulfilled"
      ? library.value.events.filter((e) => e.day >= friday && e.day <= sunday)
      : [];
  const seen = new Set<string>();
  for (let i = 0; i < selected.length; i += 10) {
    const batch = await Promise.all(selected.slice(i, i + 10).map(enrich));
    for (const e of batch) {
      if (seen.has(e.id)) continue;
      seen.add(e.id);
      const free = libraryProgramIsFree(e);
      rows.push({
        key: "library-" + e.id,
        series: e.title + "|" + e.branch,
        title: e.title,
        href: e.branch ? libraryEventPath(e) : libraryPath + "/" + e.id,
        day: e.day,
        start: e.start,
        time: programTime(e.time, e.start),
        city: libraryCity(e.address, e.branch),
        venue: e.branch || "Gwinnett County Public Library",
        price: free ? "Free" : "",
        free,
        family: e.tags.some((t) => t === "Kids" || t === "All ages"),
        summary: e.description,
      });
    }
  }
  rows.sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  return { rows, incomplete: events.status === "rejected" || library.status === "rejected" };
});

type Feature = { id: string; day: string; note: string; photo?: Photo };
const editions: Record<string, Feature[]> = {
  "2026-12-04": [
    {
      id: "atg-festival-of-100-trees-duluth-2026-11-21",
      day: "2026-12-05",
      note: "Browse the holiday trees at Duluth’s historic railway museum.",
      photo: {
        src: "/social/weekend-railway-museum.jpg",
        alt: "Rail cars and exhibition buildings at the Southeastern Railway Museum in Duluth",
      },
    },
    {
      id: "atg-lawrenceville-christkindl-market-2026-11-20",
      day: "2026-12-04",
      note: "Stop at the Lawrenceville Lawn for German ornaments, warm pretzels and apple strudel.",
    },
    {
      id: "atg-holiday-pops-joe-gransden-2026",
      day: "2026-12-06",
      note: "Hear Joe Gransden on trumpet with the Gwinnett Symphony Orchestra and Chorus at Sunday’s matinee.",
    },
  ],
};

export function weekendPicks(rows: WeekendSession[], friday: string, today: string) {
  const available = rows.filter((e) => e.day >= today);
  const selected: WeekendSession[] = [];
  const used = new Set<string>();
  for (const feature of editions[friday] || []) {
    const row = available.find((e) => e.day === feature.day && e.key.startsWith(feature.id + "/"));
    if (row && !used.has(row.series)) {
      selected.push({ ...row, summary: feature.note, photo: row.photo || feature.photo });
      used.add(row.series);
    }
  }
  const curatedCount = selected.length;
  const intro =
    friday === "2026-12-04" && curatedCount === 3
      ? "See the festival trees in Duluth, shop the Christkindl Market in Lawrenceville or catch the symphony’s Sunday matinee."
      : undefined;
  const days = Array.from(new Set(available.map((e) => e.day)));
  function add(row?: WeekendSession) {
    if (row && !used.has(row.series) && selected.length < 3) {
      selected.push(row);
      used.add(row.series);
    }
  }
  for (const day of days) {
    if (selected.some((e) => e.day === day)) continue;
    const pool = available.filter((e) => e.day === day && !used.has(e.series));
    add(pool.find((e) => e.photo) || pool.find((e) => !e.key.startsWith("library-")) || pool[0]);
  }
  for (const row of available) add(row);
  return {
    picks: selected,
    curated: selected.length > 0 && selected.length === curatedCount,
    intro,
  };
}
