import Link from "next/link";
import { ReleaseList } from "@/components/SectionFront";
import { landingPageMetadata } from "@/lib/landing-page-metadata";
import { PUBLISHED, STORY_FIELDS, publication, releasesPath, type Story } from "@/lib/publication";

export const revalidate = 60;
export const metadata = landingPageMetadata({
  path: releasesPath,
  title: "Gwinnett County Press Releases",
  description: "Read the latest announcements from Gwinnett County organizations, with the issuing organization and publication date on each release.",
  socialTitle: "Press releases from across Gwinnett",
  socialDescription: "Read announcements from local groups, public agencies and other Gwinnett organizations in their own words.",
  image: "/social/local-life.jpg",
  imageAlt: "Local Life from All Things Gwinnett, with a school bus and homes on a neighborhood street.",
});

export default async function PressReleases() {
  const stories = await publication.fetch<Story[]>(
    `*[${PUBLISHED} && section == "local-life" && "press-releases" in categories[]->slug.current]
      | order(publishedAt desc, _id asc){${STORY_FIELDS}}`,
    {}, { next: { revalidate } }
  );
  return <main id="main" className="site-width section-front sf-release-archive" data-section="local-life">
    <Link className="story-label" href="/local-life">Local life</Link>
    <header className="sf-mast">
      <h1>Press releases</h1>
      <p>Announcements from Gwinnett organizations in their own words.</p>
    </header>
    {stories.length ? <ReleaseList stories={stories} archive /> : <p>No press releases yet.</p>}
  </main>;
}
