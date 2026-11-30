import { landingPageMetadata } from "@/lib/landing-page-metadata";
import Link from "next/link";
import Image from "next/image";
import { imageUrl } from "@/lib/publication";
import { shortPrice } from "@/lib/home-weekend";
import { weekend } from "@/lib/weekend";
import { arrangeCalendar } from "@/lib/calendar-runs";
import { calendar, occurrencePath, type EventOccurrence } from "@/lib/events";
import { localClock, shift, validDay, zone } from "@/lib/event-time";
import { facebookGroup } from "@/lib/gwinnett";
import "@/components/community.css";
import EventFilters from "./EventFilters";
import "./agenda.css";
export const metadata = landingPageMetadata({
  path: "/events",
  title: "Gwinnett County Events Calendar",
  description: "Find events in Gwinnett County this week or pick a date. Filter by city and age group, or jump to library programs, GCPS dates, and Pokémon events.",
  socialTitle: "What’s happening in Gwinnett this week?",
  socialDescription: "Pick your city and see what’s coming up, from library storytimes to trivia and Pokémon league nights.",
  image: "/social/events.jpg",
  imageAlt: "Events from All Things Gwinnett, with neighbors gathered for an outdoor concert in pixel art.",
});
function label(day: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", {
    ...options,
    timeZone: "UTC",
  }).format(new Date(day));
}
const clock = new Intl.DateTimeFormat("en-US",{timeZone:zone,hour:"numeric",minute:"2-digit"});
const cityOf = (e:EventOccurrence)=>(e.city || e.neighborhood || "").trim();

function matchesAudience(e:EventOccurrence, audience:string) {
  if (!audience) return true;
  const description = [e.title,e.summary,...(e.eventFormats||[])].join(" ");
  const all = /\ball[- ]ages\b|\ball ages welcome\b/i.test(description);
  if (audience==="Kids") return all || /\b(kids?|children|families|family-friendly|preschoolers?|toddlers?)\b/i.test(description);
  if (audience==="Teens") return all || /\b(teens?|teenagers?|high school students)\b/i.test(description);
  if (audience==="Adults") return all || /\b(adults?|18\+|21\+)/i.test(description);
  return audience==="All ages" && all;
}

type AgendaEvent = EventOccurrence & { sessions?: EventOccurrence[]; showPhoto?: boolean };
function EventRow({e,day,showDate=false}:{e:AgendaEvent;day:string;showDate?:boolean}) {
  const continued = e.day < day;
  const end = e.endsAt && localClock(e.endsAt).slice(0,10);
  const price = shortPrice(e);
  const photo = e.showPhoto && imageUrl(e.image,320,240);
  return <li className="agenda-event">
      <div className="agenda-time">{showDate && <time dateTime={day}>{label(day,{month:"short",day:"numeric",year:"numeric"})}</time>}
        {continued ? "See hours" : <time dateTime={e.startsAt}>{clock.format(new Date(e.startsAt))}</time>}</div>
      <div className="agenda-event-copy">{photo && <Image className="agenda-photo" src={photo} width={80} height={60} alt={e.image?.alt || ""}/>}<Link href={occurrencePath(e)} prefetch={false}>{e.title}</Link>
        <p>{[e.venue,cityOf(e)].filter(Boolean).join(" · ")}{end && end > day && " · Through " + label(end,{month:"short",day:"numeric"})}</p></div>
      {price && <span className="agenda-price">{price}</span>}
      {e.sessions && e.sessions.length>1 && <details className="agenda-sessions"><summary>View dates ({e.sessions.length})</summary>
        {e.sessions.map(session=><p key={session._id+session.startsAt}><Link href={occurrencePath(session)} prefetch={false}>{label(session.day,{weekday:"short",month:"short",day:"numeric"})} · {clock.format(new Date(session.startsAt))}</Link></p>)}
      </details>}
    </li>;
}

function normalizeSearch(value:string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
}

function searchEvents(events:AgendaEvent[], query:string) {
  const terms=normalizeSearch(query).split(/\s+/);
  const groups=new Map<string,{event:AgendaEvent;score:number}>();
  for (const e of events) {
    const title=normalizeSearch(e.title || "");
    const venue=normalizeSearch(e.venue || "");
    const text=normalizeSearch([e.title,e.venue,cityOf(e),e.summary,e.organizer,...(e.gameTopics||[]),...(e.eventFormats||[])].join(" "));
    if (!terms.every(term=>text.includes(term))) continue;
    const score=terms.reduce((sum,term)=>sum+(title.includes(term)?3:venue.includes(term)?1:0),0);
    const group=groups.get(e._id);
    if (group) {
      group.event.sessions=[...(group.event.sessions || [{...group.event}]),...(e.sessions || [e])];
    } else groups.set(e._id,{event:{...e},score});
  }
  return Array.from(groups.values()).sort((a,b)=>b.score-a.score || a.event.startsAt.localeCompare(b.event.startsAt)).map(row=>row.event);
}

function DatedList({events,from,singleDay=false}:{events:AgendaEvent[];from:string;singleDay?:boolean}) {
  const days=new Map<string,AgendaEvent[]>();
  for(const e of events){
    const day=e.day<from?from:e.day;
    const rows=days.get(day);
    if(rows) rows.push(e); else days.set(day,[e]);
  }
  return <>{Array.from(days,([day,rows])=><div className="agenda-day" key={day}>
    {!singleDay && <h3><time dateTime={day}>{label(day,{weekday:"long",month:"long",day:"numeric"})}</time></h3>}
    <ul>{rows.map(e=><EventRow key={e._id+e.startsAt} e={e} day={day}/>)}</ul></div>)}</>;
}

export default async function Page({searchParams:q}:{searchParams:{q?:string;city?:string;date?:string;audience?:string;when?:string;free?:string}}){
  const query=typeof q.q==="string" ? q.q.trim().slice(0,120) : "";
  const city = typeof q.city === "string" ? q.city : "";
  const audience = ["Kids","Teens","Adults"].includes(q.audience || "") ? q.audience! : "";
  const free = q.free === "1";
  const now = Date.now();
  const today=localClock(now).slice(0,10);
  const date=typeof q.date === "string" && validDay(q.date) && q.date>=today && q.date<="2100-12-31" ? q.date : "";
  const weekendOnly = !date && q.when === "weekend";
  const {friday,sunday} = weekend(now);
  const from = date || (weekendOnly && friday > today ? friday : today);
  const to = date || (weekendOnly ? sunday : shift(today,365));
  const saturday=shift(today,6-new Date(today).getUTCDay()), nextEnd=shift(saturday,7);
  const shortRange = Boolean(date || weekendOnly);
  const all=await calendar(shift(from,-28), shortRange ? shift(to,28) : to);
  const {daily,ongoing}=arrangeCalendar(all,from,to);
  const cities=Array.from(new Set(all.map(cityOf).concat(city).filter(Boolean))).sort();
  const match=(e:EventOccurrence)=>(!city || cityOf(e)===city) && matchesAudience(e,audience) && (!free || shortPrice(e)==="Free");
  
  const dated: AgendaEvent[] = daily.filter(match);
  for (const run of ongoing) {
    const sessions = run.dates.filter(match);
    if (!sessions.length) continue;
    // List each scheduled occurrence this week and in date-filtered views.
    // Farther out, one expandable entry keeps long-running series compact.
    const individual = query ? [] : sessions.filter(e => shortRange || e.day <= saturday);
    const grouped = sessions.slice(individual.length);
    for (const e of individual) dated.push(e);
    if (grouped.length) dated.push({...grouped[0], sessions:grouped});
  }
  dated.sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
  const photoIds = new Set<string>();
  for (let index = 0; !query && index < dated.length && photoIds.size < 2; index++) {
    const e = dated[index];
    if (e.day >= friday && e.day <= sunday && e.image?.asset && !photoIds.has(e._id)) {
      dated[index] = {...e, showPhoto:true};
      photoIds.add(e._id);
    }
  }
  const periods=shortRange?[{title:date ? "Events on "+label(date,{weekday:"short",month:"long",day:"numeric"}) : "This weekend",rows:dated}]:[
    {title:"This week",rows:dated.filter(e=>e.day<=saturday)},
    {title:"Next week",rows:dated.filter(e=>e.day>saturday&&e.day<=nextEnd)}];
  const months=new Map<string,AgendaEvent[]>();
  if(!shortRange) for(const e of dated.filter(e=>e.day>nextEnd)){
    const key=e.day.slice(0,7),rows=months.get(key);
    if(rows) rows.push(e); else months.set(key,[e]);
  }
  const results=query ? searchEvents(dated,query) : [];
  return <main id="main" className="site-width page-content county-agenda">
    <header className="agenda-heading"><h1>Gwinnett events</h1><Link href="/events/submit">Submit an event</Link></header>
    <div className="agenda-layout"><aside className="agenda-tools">
      <EventFilters key={JSON.stringify([city,date,audience,query,weekendOnly,free])} query={query} cities={cities} city={city} date={date} audience={audience} today={today} weekend={weekendOnly} free={free}/>
      <nav className="agenda-related" aria-label="More calendars"><strong>More calendars</strong><Link href="/events/gwinnett-libraries">Gwinnett library events</Link><Link href="/events/gcps">GCPS school calendar</Link><Link href="/events/pokemon">Pokémon events</Link></nav>
    </aside><div className="agenda-results">
    {(query || !dated.length) ? <section className="agenda-day"><h2>{query ? "Search results for “"+query+"”" : periods[0].title}</h2>{results.length ? <ul>{results.map(e=><EventRow key={e._id} e={e} day={e.day < from ? from : e.day} showDate/>)}</ul> : <p>No matching events. <Link className="text-link" href="/events">Clear filters</Link></p>}</section> : <>
      {periods.map(p=><section key={p.title}><h2>{p.title}</h2>{p.rows.length?<DatedList events={p.rows} from={from} singleDay={Boolean(date)}/>:<p>No events listed for this week.</p>}</section>)}
      {!shortRange && months.size>0 && <section><h2>Looking ahead</h2>{Array.from(months,([month,events])=><details className="agenda-month" key={month}><summary>{label(month+"-01",{month:"long",year:"numeric"})} ({events.length})</summary><DatedList events={events} from={from}/></details>)}</section>}
    </>}
    </div></div>
    <p><a className="text-link" href={facebookGroup} target="_blank" rel="noopener noreferrer">Ask neighbors about upcoming events in the ATG Facebook group ↗</a></p>
    <nav aria-label="Explore more event calendars" className="agenda-calendar-ctas">
      {[
        {href:"/events/pokemon",title:"Pokémon events",description:"Trade nights, tournaments and local league play.",icon:"cards"},
        {href:"/events/gcps",title:"GCPS school calendar",description:"School breaks, digital learning days and early dismissals.",icon:"calendar"},
        {href:"/events/gwinnett-libraries",title:"Gwinnett library events",description:"Find storytimes and workshops at your branch.",icon:"books"},
      ].map(({href,title,description,icon})=><Link key={href} href={href} className={"calendar-destination "+icon}>
        <span className="destination-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {icon==="cards"?<><path d="m7 4-4 1 3 15 3-1"/><rect x="9" y="3" width="12" height="17" rx="2"/><path d="m15 8 2.5 3.5-2.5 3.5-2.5-3.5z"/></>:icon==="calendar"?<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 5-5"/></>:<><path d="M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/></>}
        </svg></span>
        <span className="destination-copy"><strong>{title}</strong><span>{description}</span></span>
        <span className="destination-arrow" aria-hidden="true">→</span>
      </Link>)}
    </nav>
  </main>;
}
