import { landingPageMetadata } from "@/lib/landing-page-metadata";
import BrowsePage, { type Filters } from "@/components/BrowsePage";
export const revalidate = 60;
export const metadata = landingPageMetadata({
  path: "/local-life",
  title: "Gwinnett County Schools, Growth & Local Life",
  description: "How has Gwinnett grown, and what’s changed in its schools? Explore the numbers, meet local athletes, and see how your part of the county compares.",
  socialTitle: "What’s changing in your corner of Gwinnett?",
  socialDescription: "Gwinnett passed a million residents. See where the county grew, how its schools have changed, and which local athletes are headed to Division I.",
  image: "/social/local-life.jpg",
  imageAlt: "Local Life from All Things Gwinnett, with a school bus and new homes on a neighborhood street.",
});
export default function Page({ searchParams }: { searchParams: Filters }) {
  return <BrowsePage kind="local-life" filters={searchParams} />;
}
