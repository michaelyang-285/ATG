import type { MetadataRoute } from "next";
import { categoryInventory } from "@/lib/directory/category-inventory";
import { listingPath } from "@/lib/directory/profile";
import { localClock, shift } from "@/lib/event-time";
import { calendar, occurrencePath } from "@/lib/events";
import { libraryAgenda, libraryEventPath } from "@/lib/library-events";
import { publication, PUBLISHED } from "@/lib/publication";

export const dynamic = "force-dynamic";

const origin = "https://allthingsgwinnett.com";
const pages = [
  "/", "/food-drink", "/things-to-do", "/local-life", "/local-life/press-releases", "/guides", "/areas",
  "/events", "/this-weekend", "/events/pokemon", "/events/gcps",
  "/events/gwinnett-libraries", "/events/submit", "/deals", "/directory",
  "/newsletter", "/about", "/advertise", "/contact", "/contribute",
  "/editorial-standards", "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const today = localClock(Date.now()).slice(0, 10);
  const [content, inventory, events, libraries] = await Promise.all([
    publication.fetch<{
      stories: {slug: string; modified: string}[];
      authors: string[];
    }>(`{
      "stories": *[${PUBLISHED}]{"slug":slug.current,"modified":coalesce(_updatedAt,publishedAt)},
      "authors": *[_type=="author" && defined(slug.current)].slug.current
    }`, {}, {next: {revalidate: 60}}),
    categoryInventory(),
    calendar(today, shift(today, 365)),
    libraryAgenda().catch(error => {
      console.error("Library events unavailable for sitemap", error);
      return {rows: []};
    }),
  ]);

  const paths = [
    ...pages,
    ...events.map(occurrencePath),
    ...libraries.rows.filter(event => event.branch).map(libraryEventPath),
    ...content.authors.map(slug => "/authors/" + encodeURIComponent(slug)),
    ...inventory.slugs.map(slug => "/directory/category/" + encodeURIComponent(slug)),
    ...inventory.listings.map(listing => listingPath(listing.slug)),
  ];
  const entries = new Map<string, string | undefined>();
  for (const path of paths) entries.set(path, undefined);
  for (const story of content.stories) {
    entries.set("/stories/" + encodeURIComponent(story.slug), story.modified);
  }

  // Next's metadata serializer inserts loc text verbatim, including query separators.
  return Array.from(entries, ([path, lastModified]) => ({
    url: (origin + path).replace(/&/g, "&amp;"),
    lastModified,
  }));
}
