import { landingPageMetadata } from "@/lib/landing-page-metadata";
import BrowsePage, { type Filters } from "@/components/BrowsePage";
export const revalidate = 60;
export const metadata = landingPageMetadata({
  path: "/things-to-do",
  title: "Things to Do in Gwinnett County",
  description: "Walk the trails at Tribble Mill Park, see the trains in Duluth, or catch a show in Sugar Hill. Find family outings and more ways to spend a day in Gwinnett.",
  socialTitle: "Got a free afternoon in Gwinnett?",
  socialDescription: "Take the kids to see the trains in Duluth, walk a lakeside trail in Lawrenceville, or make a night of it in downtown Sugar Hill.",
  image: "/social/things-to-do.jpg",
  imageAlt: "Things to Do from All Things Gwinnett, with a family visiting a historic locomotive in Duluth.",
});
export default function Page({ searchParams }: { searchParams: Filters }) {
  return <BrowsePage kind="things-to-do" filters={searchParams} />;
}
