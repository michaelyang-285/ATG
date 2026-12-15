import ListingLogo from "@/components/ListingLogo";
import Link from "next/link";
import { branchName, publicAddress } from "@/lib/directory/branch";
import { food, groupsFor, groupUrl } from "@/lib/directory/browse-groups";
import { facebookGroup } from "@/lib/gwinnett";
import group from "@/lib/facebook-group.json";
import { formatDate, isGuide, isPressRelease, releasesPath, storyHref, type Business, type Story } from "@/lib/publication";
import { DirectionIcon } from "./DirectionIcon";
import { StoryImage } from "./Publication";
import CalendarHighlights from "./CalendarHighlights";
import SectionAgenda from "./SectionAgenda";
import PlacesToGo from "./PlacesToGo";
import "./section-front.css";

const sections = {
  "food-drink": {
    title: "Food & drink",
    deck: "Where to eat, what to order, and where to shop for dinner in Gwinnett.",
    explore: "Find your next stop",
    links: [["Local food directory", "/directory/category/food-drink"], ["Markets & grocers", "/directory/category/grocery-stores-supermarkets"], ["Send a food tip", "/contact"]],
    more: "More food stories",
    community: "Where should we eat next?",
    prompt: "Tell your neighbors about a dish worth crossing the county for. Give the restaurant, the city, and your order.",
  },
  "things-to-do": {
    title: "Things to do",
    deck: "Make a plan in Gwinnett, from a morning on the trails to a show in downtown Sugar Hill.",
    explore: "Plan an outing",
    links: [["Events calendar", "/events"], ["Parks, museums & shows", "#places-to-go"], ["Submit an event", "/events/submit"]],
    more: "More outings & guides",
    community: "What’s happening near you?",
    prompt: "Ask for a rainy-day outing, a date-night idea, or somewhere to take the kids. Mention your city so neighbors know where to start.",
  },
  "local-life": {
    title: "Local life",
    deck: "Schools, neighborhoods, and the numbers behind the changes you see across Gwinnett.",
    explore: "Around the county",
    links: [["GCPS school dates", "/events/gcps"], ["Library programs", "/events/gwinnett-libraries"], ["Explore by area", "/areas"], ["Press releases", releasesPath]],
    more: "More local stories",
    community: "What’s changing in your neighborhood?",
    prompt: "Bring your school questions, share what you’ve noticed on your street, or ask someone who’s lived here a little longer.",
  },
};
type Section = keyof typeof sections;

function Feature({ story }: { story: Story }) {
  const href = storyHref(story);
  return <article className={story.image?.asset ? "sf-feature" : "sf-feature sf-feature-text"}>
    {story.image?.asset && <div className="sf-picture"><StoryImage story={story} priority quality={70} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1280px) 55vw, 670px" /></div>}
    <div className="sf-feature-copy">
      <h2><Link href={href} className="sf-feature-link">{story.title}</Link></h2>
      <p className="sf-byline">
        {story.author?.name && <span>By {story.author.name}</span>}
        {story.publishedAt && <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>}
      </p>
      {story.excerpt && <p className="sf-excerpt">{story.excerpt}</p>}
      <span className="sf-read" aria-hidden="true">{isGuide(story) ? "Read the guide" : "Read the story"} <DirectionIcon /></span>
    </div>
  </article>;
}

function MoreStories({ stories, heading }: { stories: Story[]; heading: string }) {
  if (!stories.length) return null;
  const renderStories = (items: Story[]) => <ul className="sf-stories">
    {items.map(story => <li key={story._id}>
      {story.image?.asset && <div className="sf-thumb"><StoryImage story={story} sizes="(max-width: 760px) 76px, (max-width: 1200px) 12vw, 145px" /></div>}
      <div><h3><Link href={storyHref(story)}>{story.title}</Link></h3>
        {story.publishedAt && <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>}
        {story.excerpt && <p>{story.excerpt}</p>}</div>
    </li>)}
  </ul>;
  return <section aria-label={heading}>
    {stories.length > 1 && <h2>{heading}</h2>}
    {renderStories(stories.slice(0, 3))}
    {stories.length > 3 && <details className="sf-archive"><summary>See all stories</summary>{renderStories(stories.slice(3))}</details>}
  </section>;
}

export function ReleaseList({ stories, archive = false }: { stories: Story[]; archive?: boolean }) {
  const Title = archive ? "h2" : "h3";
  return <ul className="sf-release-list">
    {stories.map(story => (
      <li key={story._id}>
        {story.image?.asset && <div className="sf-release-thumb">
          <StoryImage story={story} sizes="(max-width: 650px) calc(100vw - 40px), 260px" />
        </div>}
        <div>
          <p className="sf-byline">
            {story.author?.name && <span>{story.author.name}</span>}
            {story.publishedAt && <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time>}
          </p>
          <Title><Link href={storyHref(story)}>{story.title}</Link></Title>
          {story.excerpt && <p className="sf-note">{story.excerpt}</p>}
        </div>
      </li>
    ))}
  </ul>;
}

function FoodListings({ businesses, lead }: { businesses: Business[]; lead?: Story }) {
  const places = businesses.filter(b => groupsFor(b).has(food));
  if (!places.length) return null;
  const byKey = new Map<string, Business>();
  for (const b of businesses) {
    byKey.set(b.profileSlug ? "local:"+b._id : "sanity:"+b._id, b);
  }
  const linked = Array.from(new Set(lead?.relatedDirectoryListings || [])).flatMap(id => {
    const b = byKey.get(id);
    return b ? [b] : [];
  });
  const picks = (linked.length ? linked : places).slice(0, 4);
  return <section className="sf-places"><h2>{linked.length ? (lead && isGuide(lead) ? "Places in this guide" : "Places in this story") : "Restaurants & markets"}</h2>
    <ul className="sf-listings">{picks.map(b => <li key={b._id}>
      <Link href={'/directory/' + encodeURIComponent(b.slug)}>
        <ListingLogo src={b.logo} size={54} loading="lazy" />
        <span><strong>{branchName(b)}</strong>
          <small>{publicAddress(b.address)?.city || b.neighborhood}</small>
          {b.summary && <span className="sf-place-detail">{b.summary.split(/(?<=[.!?])\s+/)[0]}</span>}
        </span><DirectionIcon />
      </Link></li>)}</ul>
    <Link className="sf-action" href={groupUrl(food)}>Browse all {places.length} food listings <DirectionIcon /></Link>
  </section>;
}

export default function SectionFront({ section, stories, businesses, filtered }: {
  section: Section; stories: Story[]; businesses: Business[]; filtered: boolean;
}) {
  const desk = sections[section];
  const releases = stories.filter(isPressRelease);
  const [lead, ...more] = stories.filter(story => !isPressRelease(story));
  const feature = lead ? <Feature story={lead} /> : releases.length ? null : <div className="sf-empty">
    <h2>{filtered ? "No stories match this selection." : "The first stories are on their way."}</h2>
    {filtered && <Link className="sf-action" href={'/' + section}>Clear story filters <DirectionIcon /></Link>}
  </div>;
  const sectionLinks = <nav className="sf-links" aria-label={desk.explore}><h2>{desk.explore}</h2>
        <ul>{desk.links.map(([label, href]) => <li key={href}><Link href={href}>{label}<DirectionIcon /></Link></li>)}</ul>
      </nav>;
  return <main id="main" className="site-width section-front" data-section={section}>
    <header className="sf-mast"><h1>{desk.title}</h1><p>{desk.deck}</p></header>
    {sectionLinks}
    <div className="sf-lead-pair">
        {feature}
        {section !== "food-drink" && <SectionAgenda section={section} />}
      </div>
    <div className="sf-columns">
      <div className="sf-feed">
        {section === "food-drink" && <FoodListings businesses={businesses} lead={lead} />}
        <MoreStories stories={more} heading={desk.more} />
        {section === "things-to-do" && <PlacesToGo />}
      </div>
    </div>
    {releases.length > 0 && <section className="sf-releases" aria-labelledby="press-title">
      <h2 id="press-title"><Link href={releasesPath}>Press releases <DirectionIcon /></Link></h2>
      <ReleaseList stories={releases.slice(0, 3)} />
      {releases.length > 3 && <Link className="sf-action" href={releasesPath}>All press releases <DirectionIcon /></Link>}
    </section>}
    {section === "things-to-do" && <CalendarHighlights sectionFront />}
    <aside className="sf-community"><div><h2>{desk.community}</h2><p>{desk.prompt}</p></div>
      <a href={facebookGroup} target="_blank" rel="noopener noreferrer">Join {group.memberCountDisplay} members <DirectionIcon external /></a>
    </aside>
  </main>;
}
