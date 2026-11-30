import Link from "next/link";
import { weekend } from "@/lib/weekend";
import { homeWeekend } from "@/lib/home-weekend";
import { dayLabel } from "@/lib/library-events";
import "./weekend.css";

export default async function WeekendPreview() {
  const { friday, sunday } = weekend();
  const picks = await homeWeekend(friday, sunday);
  return <section className="atg-weekend weekend-preview" data-home-placement="weekend_section">
    <div className="home-section-heading">
      <div><p className="weekend-dates">{dayLabel(friday)} – {dayLabel(sunday)}</p>
        <h2><Link href="/this-weekend">This weekend in Gwinnett</Link></h2></div>
      <Link className="text-link" href="/this-weekend">See the full weekend</Link>
    </div>
    {picks.length > 0 && <div className="weekend-picks">{picks.map(event =>
      <article key={event.day}>
        <p className="home-event-time"><time dateTime={event.day}>{dayLabel(event.day)}</time> · {event.time}</p>
        <h3><Link href={event.href}>{event.title}</Link></h3>
        <p>{[event.place, event.price].filter(Boolean).join(" · ")}</p>
      </article>)}</div>}
  </section>;
}
