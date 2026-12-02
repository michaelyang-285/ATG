import { publication, PUBLISHED, isGuide, sections, sectionOf, storyHref, type Story, type Business } from "../publication";
import { eventDates, eventFields, occurrencePath, type EventRecord } from "../events";
import { localClock, shift } from "../event-time";
import { weekend } from "../weekend";
import { directoryClient, directoryPublic } from "../directory/public";
import { groupsFor, landings } from "../directory/browse-groups";
import { activeDeal } from "../directory/deal";
import { libraryAgenda, libraryEventPath, libraryPath } from "../library-events";
import { fingerprint, type Snapshot } from "./protocol";

type Inventory = {
  stories: (Story & { _rev: string })[];
  authors: { slug: string; _rev: string }[];
  businesses: (Business & { _rev: string })[];
  events: EventRecord[];
  settings: string | null;
};

const inventoryQuery = `{
  "stories": *[${PUBLISHED}] | order(publishedAt desc, _id asc){
    _rev,title,excerpt,section,format,publishedAt,mainImage,"slug":slug.current,
    "author":author->{name,"slug":slug.current},"categories":categories[]->{title,"slug":slug.current}
  },
  "authors": *[_type=="author" && defined(slug.current)]{_rev,"slug":slug.current},
  "businesses": *[_type=="business" && defined(slug.current)]{_rev,"slug":slug.current,category,categories},
  "events": *[_type=="event" && defined(startsAt)]{${eventFields}},
  "settings": *[_type=="siteSettings"][0]._rev
}`;

function validSlug(s: unknown): s is string {
  return typeof s === "string" && !!s && !/[/?#\\\s]/.test(s) && s !== "." && s !== "..";
}

export async function publicationInventory(): Promise<Snapshot> {
  // A missing directory connection must never look like a mass removal.
  if (!directoryClient()) throw new Error("Public directory unavailable");
  const [content, members] = await Promise.all([
    publication.withConfig({ useCdn: false }).fetch<Inventory>(inventoryQuery, {}, { cache: "no-store" }),
    directoryPublic(),
  ]);
  const pages: Snapshot = {};
  const cards = content.stories.filter(s => validSlug(s.slug)).map(story => {
    const { _rev, ...card } = story;
    pages[storyHref(story)] = fingerprint([_rev, story.author, story.categories]);
    return card;
  });
  pages["/"] = fingerprint([content.settings, cards.slice(0, 12)]);
  for (const section of sections)
    pages["/" + section.slug] = fingerprint(cards.filter(s => sectionOf(s) === section.slug));
  pages["/guides"] = fingerprint(cards.filter(isGuide));
  for (const author of content.authors.filter(a => validSlug(a.slug))) {
    pages["/authors/" + encodeURIComponent(author.slug)] =
      fingerprint([author._rev, cards.filter(s => s.author?.slug === author.slug)]);
  }

  // Public member profiles take precedence over editorial records at the same URL.
  const listings = new Map<string, Business>();
  for (const listing of [...content.businesses, ...members] as Business[])
    if (validSlug(listing.slug) && !["submit", "manage"].includes(listing.slug)) listings.set(listing.slug, listing);
  const categories = new Map<string, Snapshot>();
  const directory: Snapshot = {};
  const deals: Snapshot = {};
  for (const [slug, listing] of Array.from(listings)) {
    const path = "/directory/" + encodeURIComponent(slug);
    const deal = listing.premium ? activeDeal(listing.deal) : null;
    const revision = fingerprint({ ...listing, deal });
    pages[path] = directory[path] = revision;
    if (deal) deals[path] = fingerprint(deal);
    for (const group of Array.from(groupsFor(listing))) {
      const groupPages = categories.get(group) || {};
      groupPages[path] = revision;
      categories.set(group, groupPages);
    }
  }
  pages["/directory"] = fingerprint(directory);
  pages["/deals"] = fingerprint(deals);
  for (const [slug, group] of Object.entries(landings)) {
    if (categories.has(group.name)) pages["/directory/category/" + slug] = fingerprint(categories.get(group.name));
  }

  const today = localClock(Date.now()).slice(0, 10);
  const end = shift(today, 365);
  const { friday, sunday } = weekend();
  const calendar: Snapshot = {}, pokemon: Snapshot = {}, weekendEvents: Snapshot = {};
  for (const event of content.events) {
    if (!validSlug(event.slug) || ["submit","gcps","pokemon","gwinnett-libraries"].includes(event.slug)) continue;
    for (const occurrence of eventDates(event)) {
      const path = occurrencePath(occurrence);
      const { additionalSessions, weeklyUntil, ...detail } = occurrence;
      pages[path] = fingerprint(detail);
      const lastDay = localClock(occurrence.endsAt || occurrence.startsAt).slice(0, 10);
      if (event.cancelled || lastDay < today || occurrence.day > end) continue;
      calendar[path] = pages[path];
      if (!event.outsideGwinnett && event.gameTopics?.includes("pokemon")) pokemon[path] = pages[path];
      if (lastDay >= friday && occurrence.day <= sunday) weekendEvents[path] = pages[path];
    }
  }
  pages["/events"] = fingerprint(calendar);
  pages["/events/pokemon"] = fingerprint(pokemon);
  pages["/this-weekend"] = fingerprint([friday, weekendEvents]);
  return pages;
}

export async function libraryInventory(previous: Snapshot): Promise<Snapshot> {
  const { rows } = await libraryAgenda();
  const pages: Snapshot = {};
  const oldPaths = new Map(Object.keys(previous).map(path => [path.match(/-(\d+)$/)?.[1], path]));
  for (const event of rows) {
    // A branch lookup can temporarily fail while its RSS entry is still live.
    if (!event.branch) {
      const known = oldPaths.get(event.id);
      if (known) pages[known] = previous[known];
      continue;
    }
    pages[libraryEventPath(event)] = fingerprint(event);
  }
  pages[libraryPath] = fingerprint(pages);
  return pages;
}
