import Image from "next/image";
import Link from "next/link";
import { Suspense, cache } from "react";
import { weekend, weekendListings, weekendPicks, type WeekendSession } from "@/lib/weekend";
import { forecast } from "@/lib/weekend-weather";
import { localClock, shift } from "@/lib/event-time";
import { dayLabel } from "@/lib/library-events";
import { cities } from "@/lib/gwinnett";
import { eventPageMetadata } from "@/lib/event-metadata";
import { siteUrl } from "@/lib/publisher";
import NewsletterSignup from "@/components/NewsletterSignup";
import WeekendFilters from "./WeekendFilters";
import "./weekend-guide.css";

const path = "/this-weekend";
const dayName = (day: string) =>
  new Date(day).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const guide = cache(async () => {
  const now = Date.now();
  const { friday, sunday } = weekend(now);
  const today = localClock(now).slice(0, 10);
  const { rows, incomplete } = await weekendListings(friday, sunday);
  return { today, friday, sunday, rows, incomplete, ...weekendPicks(rows, friday, today) };
});

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { city?: string; free?: string; family?: string };
}) {
  const { friday, sunday, picks, intro } = await guide();
  const dates = dateFormat.formatRange(new Date(friday), new Date(sunday));
  const title = "Things to do in Gwinnett this weekend | " + dates;
  const description = intro
    ? dates + " in Gwinnett. " + intro
    : "Find Friday, Saturday and Sunday plans in Gwinnett County for " +
      dates +
      ", including free events and family outings.";
  const photo = picks[0]?.photo || {
    src: "/social/things-to-do.jpg",
    alt: "Things to do in Gwinnett County",
  };
  const image = {
    url: photo.src.startsWith("/") ? siteUrl + photo.src : photo.src,
    alt: photo.alt,
    width: 1200,
    height: 630,
  };
  const meta = eventPageMetadata(title, description, path, image);
  return {
    ...meta,
    robots:
      searchParams.city || searchParams.family || searchParams.free
        ? { index: false, follow: true }
        : undefined,
  };
}

async function Weather({ city, friday }: { city: string; friday: string }) {
  const { location, periods, link } = await forecast(city);
  const content = (
    <div className="wk-forecast">
      {[0, 1, 2].map((i) => {
        const date = shift(friday, i),
          day = periods.find((p) => p.day === date && p.isDaytime),
          night = periods.find((p) => p.day === date && !p.isDaytime);
        const condition = day?.shortForecast || night?.shortForecast || "";
        const rain = day?.probabilityOfPrecipitation?.value;
        return (
          <div key={date}>
            <strong>{dayName(date)}</strong>
            <p>
              {[day && "High " + day.temperature + "°F", night && "Low " + night.temperature + "°F"]
                .filter(Boolean)
                .join(" · ") || "Forecast unavailable"}
            </p>
            {condition && (
              <p>
                {condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase()}
                {rain != null && " · " + rain + "% chance of precipitation"}
              </p>
            )}
          </div>
        );
      })}
      <a className="text-link" href={link} target="_blank" rel="noopener noreferrer">
        National Weather Service forecast
      </a>
    </div>
  );
  return (
    <aside className="wk-weather" aria-label="Weekend forecast">
      <div className="wk-weather-desktop">
        <h3 className="wk-weather-title">Weekend weather in {location}</h3>
        {content}
      </div>
      <details className="wk-weather-mobile">
        <summary>Weekend weather in {location}</summary>
        {content}
      </details>
    </aside>
  );
}

function Pick({ e, lead }: { e: WeekendSession; lead: boolean }) {
  const note = e.summary.split(/(?<=[.!?])\s+/)[0];
  return (
    <article className={lead ? "wk-pick wk-lead" : "wk-pick"}>
      {lead && e.photo && (
        <Image
          src={e.photo.src}
          alt={e.photo.alt}
          priority
          width={1200}
          height={630}
          sizes="(max-width:760px) 100vw, 54vw"
        />
      )}
      <div>
        <p className="wk-when">
          {dayLabel(e.day)} · {e.time}
        </p>
        <h3>
          <Link href={e.href}>{e.title}</Link>
        </h3>
        <p className="wk-place">{[e.venue, e.city, e.price].filter(Boolean).join(" · ")}</p>
        {note && <p className="wk-note">{note}</p>}
      </div>
    </article>
  );
}

function Day({ day, rows }: { day: string; rows: WeekendSession[] }) {
  return (
    <section className="wk-day" id={dayName(day).toLowerCase()}>
      <h3>
        <time dateTime={day}>
          {dayName(day)}
          <span>
            {new Date(day).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            })}
          </span>
        </time>
      </h3>
      {rows.length ? (
        <ul>
          {rows.map((e) => (
            <li key={e.key}>
              <span className="wk-time">{e.time}</span>
              <div>
                <h4>
                  <Link href={e.href}>{e.title}</Link>
                </h4>
                <p>{[e.venue, e.city].filter(Boolean).join(" · ")}</p>
              </div>
              {e.price && (
                <span className={e.free ? "wk-price wk-free" : "wk-price"}>{e.price}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="wk-empty">No matching events for {dayName(day)}.</p>
      )}
    </section>
  );
}

export default async function WeekendPage({
  searchParams: q,
}: {
  searchParams: { city?: string; free?: string; family?: string };
}) {
  const { today, friday, sunday, rows, incomplete, picks, curated, intro } = await guide();
  const city = cities.includes(q.city || "") ? q.city! : "";
  const free = q.free === "1",
    family = q.family === "1",
    filtered = Boolean(city || free || family);
  const visible = rows.filter(
    (e) => (!city || city === e.city) && (!free || e.free) && (!family || e.family),
  );
  const days = [friday, shift(friday, 1), sunday];
  const remaining = days.filter((day) => day >= today);
  const past = days.filter((day) => day < today);
  const heading = curated ? "ATG’s weekend picks" : "Weekend highlights";
  return (
    <main id="main" className="site-width wk-guide">
      <header className="wk-heading">
        <p>
          {dayLabel(friday)} – {dayLabel(sunday)}
        </p>
        <h1>This weekend in Gwinnett</h1>
        {!filtered && intro && <p className="wk-intro">{intro}</p>}
      </header>
      {!filtered && picks.length > 0 && (
        <section className="wk-highlights" aria-labelledby="wk-picks-heading">
          <div className="wk-picks-heading">
            <h2 id="wk-picks-heading">{heading}</h2>
            <a href="#weekend-agenda">Jump to schedule</a>
          </div>
          <div className="wk-pick-grid">
            {picks.map((e, i) => (
              <Pick key={e.key} e={e} lead={i === 0} />
            ))}
          </div>
        </section>
      )}
      <section id="weekend-agenda" className="wk-agenda" aria-labelledby="wk-agenda-title">
        <h2 id="wk-agenda-title">Weekend schedule</h2>
        <div className="wk-schedule-layout">
          <div className="wk-tools">
            <WeekendFilters
              key={[city, free, family].join("/")}
              city={city}
              free={free}
              family={family}
            />
            <Suspense fallback={null}>
              <Weather city={city} friday={friday} />
            </Suspense>
          </div>
          <div className="wk-results">
            {incomplete && <p role="status">Some calendar listings are temporarily unavailable.</p>}
            {visible.length ? (
              <>
                <nav className="wk-jumps" aria-label="Jump to a day">
                  {days.map((day) => (
                    <a key={day} href={"#" + dayName(day).toLowerCase()}>
                      {dayName(day)}
                    </a>
                  ))}
                </nav>
                {remaining.map((day) => (
                  <Day key={day} day={day} rows={visible.filter((e) => e.day === day)} />
                ))}
                {past.length > 0 && <h2 className="wk-earlier">Earlier this weekend</h2>}
                {past.map((day) => (
                  <Day key={day} day={day} rows={visible.filter((e) => e.day === day)} />
                ))}
              </>
            ) : (
              <div className="wk-empty" role="status">
                <p>
                  {filtered
                    ? "No events match these filters this weekend."
                    : "No weekend events are listed yet."}
                </p>
                <Link
                  className="text-link"
                  href={filtered ? "/this-weekend#weekend-agenda" : "/events"}
                >
                  {filtered ? "Clear filters" : "See the full events calendar"}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="wk-newsletter">
        <div>
          <h2>Get next weekend’s picks</h2>
          <p>Local events and outings from All Things Gwinnett, delivered to your inbox.</p>
        </div>
        <NewsletterSignup />
      </section>
      <nav className="wk-more" aria-label="More event options">
        <Link href="/events">See the full events calendar</Link>
        <Link href="/events/submit">Submit an event</Link>
      </nav>
    </main>
  );
}
