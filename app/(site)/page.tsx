import { upscaleSlug } from "@/lib/upscale-dining";
import { landingPageMetadata } from "@/lib/landing-page-metadata";
import {publisher,website,siteUrl} from "@/lib/publisher";
import WeekendPreview from "@/components/WeekendPreview";
import CalendarHighlights from "@/components/CalendarHighlights";
import groupAudience from "@/lib/facebook-group.json";
import { DirectionIcon } from "@/components/DirectionIcon";
import "./home.css";
import { facebookGroup } from "@/lib/gwinnett";
import Link from "next/link";
import {
  getPublication,
  isGuide,
  storyHref,
  storyLabel,
  formatDate,
} from "@/lib/publication";
import { StoryImage, Newsletter } from "@/components/Publication";
import { firstSentence, homepageStories } from "@/lib/homepage";
import { localClock } from "@/lib/event-time";
import HomeDirectory from "@/components/HomeDirectory";
import HomepageClickMetrics from "@/components/HomepageClickMetrics";

export const metadata = landingPageMetadata({
  path: "/",
  title: "Gwinnett County Food, Events & Guides",
  description: "Plan your weekend in Gwinnett County, Georgia. Find restaurants locals recommend, browse upcoming events, and check school dates and library programs.",
  socialTitle: "What’s good in Gwinnett? Ask the locals.",
  socialDescription: "See where locals go for tacos, find a library event for the kids, and catch up on what’s changing around the county.",
  image: "/social/homepage-late-fall.jpg",
  imageAlt: "All Things Gwinnett above a pixel-art town square at dusk, with neighbors outside a taco stand.",
});

export const revalidate = 60;
export default async function HomePage() {
  const { stories, settings, businesses } = await getPublication();
  const now = Date.now();
  const { lead: featured, sidebar } = homepageStories(stories, settings, now);
  const dining = featured?.slug === upscaleSlug;
  const headline = dining ? "10 Upscale Restaurants in Gwinnett" : featured?.title;
  const summary = dining
    ? "Planning a date night or a birthday dinner? Compare prices, dress codes and private dining options at 10 local restaurants."
    : firstSentence(featured?.excerpt);
  return (
    <main id="main" className="site-width homepage">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebPage","@id":siteUrl+"/#homepage",url:siteUrl+"/",name:publisher.name,isPartOf:{"@id":website["@id"]},about:{"@id":publisher["@id"]}})}}/>
      <HomepageClickMetrics />
      <div className="home-community-line">
        <a href={facebookGroup} target="_blank" rel="noopener noreferrer">
          Join {groupAudience.memberCountDisplay} locals on Facebook <DirectionIcon />
        </a>
      </div>
      <div className="lead-layout">
        <section className="lead-story" aria-label="Featured story">
          {featured ? (
            <>
              <p className="story-label">{storyLabel(featured)}{featured.publishedAt && <> · <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time></>}</p>
              <h1 className="featured-headline">
                <Link href={storyHref(featured)}>{headline}</Link>
              </h1>
              {featured.image?.asset && <Link className="lead-photo" href={storyHref(featured)} tabIndex={-1} aria-hidden="true">
                <StoryImage story={featured} homepageLead priority quality={78} sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 960px) 48vw, (max-width: 1280px) 31vw, 380px" />
              </Link>}
              {summary && (
                <p className="lead-deck">{summary}</p>
              )}
              <div className="home-lead-links"><Link className="text-link" href={storyHref(featured)}>
                {isGuide(featured) ? "Read the guide" : "Read the story"}{" "}
                <DirectionIcon />
              </Link>
              <Link className="home-weekend-shortcut" href="/this-weekend" data-home-placement="weekend_shortcut">This weekend in Gwinnett</Link></div>
            </>
          ) : (
            <>
              <div className="launch-art" aria-hidden="true">
                <img src="/brand/logo.svg" alt="" width="360" height="120" />
              </div>
              <h1>Good stories start close to home.</h1>
              <p className="lead-deck">
                We’re getting our first local stories and guides ready. Until
                then, the conversation is happening in our Facebook group.
              </p>
              <a
                className="text-link"
                href="https://www.facebook.com/groups/allthingsgwinnett"
              >
                Join the conversation <DirectionIcon />
              </a>
            </>
          )}
        </section>
        <aside className="latest-stories" data-home-placement="secondary_story">
          <h2>Around Gwinnett</h2>
          {sidebar.length ? (
            sidebar.map(story => <article className="story-preview" key={story._id}>
              <p className="story-label">{storyLabel(story)}{story.publishedAt && <> · <time dateTime={story.publishedAt}>{formatDate(story.publishedAt)}</time></>}</p>
              <h3><Link href={storyHref(story)}>{story.title}</Link></h3>

            </article>)
          ) : (
            <>
              {[
                ["Food & drink", "Places worth a closer look.", "/food-drink"],
                [
                  "Things to do",
                  "More reasons to get out locally.",
                  "/things-to-do",
                ],
                [
                  "Local life",
                  "The changes and people shaping home.",
                  "/local-life",
                ],
              ].map(([title, body, href]) => (
                <div className="topic-preview" key={href}>
                  <h3>
                    <Link href={href}>{title}</Link>
                  </h3>
                  <p>{body}</p>
                  <span className="quiet">Stories coming soon</span>
                </div>
              ))}
            </>
          )}
        </aside>
      </div>
      <WeekendPreview />
      <CalendarHighlights />
      <Newsletter url={settings.newsletterUrl} />
      <HomeDirectory listings={businesses} today={localClock(now).slice(0, 10)} />
      <section className="home-business"><div><h2>Reach Gwinnett locals</h2>
        <p>Put your business in the directory or introduce it to the ATG community through a sponsorship.</p></div>
        <div className="home-actions"><Link className="button button-ink" href="/advertise">Advertise with ATG</Link>
        <Link className="text-link" href="/directory/submit">List your business <DirectionIcon /></Link></div>
      </section>
    </main>
  );
}
