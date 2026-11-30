"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cities as gwinnettCities } from "@/lib/gwinnett";
import { shift } from "@/lib/event-time";

type Props = {
  query: string; cities: string[]; city: string; date: string; audience: string;
  today: string; weekend: boolean; free: boolean;
};

export default function EventFilters({ cities, city, date, audience, query, today, weekend, free }: Props) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 850px)");
    const resize = () => setExpanded(media.matches);
    resize();
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const options = Array.from(new Set([...gwinnettCities, ...cities])).sort();
  const shortcuts = [
    { label: "Today", date: today }, { label: "Tomorrow", date: shift(today, 1) },
    { label: "This weekend", date: "" },
  ];
  const count = [city, audience, free].filter(Boolean).length;
  return <form action="/events" className="agenda-filters" role="search">
    <div className="agenda-search">
      <label htmlFor="agenda-query">Search events</label>
      <div><input id="agenda-query" type="search" name="q" defaultValue={query} maxLength={120} placeholder="Event, venue, or keyword" />
        <button type="submit" aria-label="Search events"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg></button>
      </div>
    </div>
    <nav className="agenda-shortcuts" aria-label="Quick dates">{shortcuts.map(item => {
      const active = item.date ? item.date === date : weekend;
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (city) params.set("city", city);
      if (audience) params.set("audience", audience);
      if (free) params.set("free", "1");
      if (!active) item.date ? params.set("date", item.date) : params.set("when", "weekend");
      return <Link key={item.label} href={params.size ? "/events?" + params : "/events"} aria-current={active ? "true" : undefined}>{item.label}</Link>;
    })}</nav>
    {weekend && <input type="hidden" name="when" value="weekend" />}
    <details className="agenda-options" open={expanded} onToggle={e => setExpanded(e.currentTarget.open)}>
      <summary>Filters{count > 0 && " (" + count + ")"}</summary>
      <div className="agenda-fields">
        <label>City<select name="city" defaultValue={city}><option value="">All cities</option>{options.map(c => <option key={c}>{c}</option>)}</select></label>
        <label>Choose a date<input name="date" type="date" defaultValue={date} min={today} max="2100-12-31" /></label>
        <label>Audience<select name="audience" defaultValue={audience}><option value="">All ages</option>{["Kids","Teens","Adults"].map(a => <option key={a}>{a}</option>)}</select></label>
        <label className="agenda-free"><input type="checkbox" name="free" value="1" defaultChecked={free}/>Free events only</label>
        <button type="submit" className="button button-orange">Apply filters</button>
      </div>
    </details>
    {(query || city || date || weekend || audience || free) && <Link className="agenda-reset" href="/events">Clear filters</Link>}
  </form>;
}
