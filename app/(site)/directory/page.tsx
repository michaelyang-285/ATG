import { landingPageMetadata } from "@/lib/landing-page-metadata";
import {hasDirectoryFilters} from "@/lib/directory/browse-groups";
import BrowsePage, { type Filters } from "@/components/BrowsePage";
import "./directory.css";
export const revalidate = 60;
const directoryMetadata = landingPageMetadata({
  path: "/directory",
  title: "Gwinnett County Business Directory",
  description: "Find independent businesses, local professionals, and community organizations in Gwinnett County. Search by name or browse restaurants, auto services, and more.",
  socialTitle: "Looking for a local business in Gwinnett?",
  socialDescription: "Need a mechanic, a new lunch spot, or someone to help with the house? Browse Gwinnett businesses by the service you need.",
  image: "/social/directory.jpg",
  imageAlt: "All Things Gwinnett Business Directory, with a neighborhood auto shop, café, and salon.",
});

export function generateMetadata({ searchParams }: { searchParams: Filters }) {
  return {
    ...directoryMetadata,
    robots: hasDirectoryFilters(searchParams) ? { index: false, follow: true } : undefined,
  };
}
export default function Page({searchParams}:{searchParams:Filters}) {
  return <div className="atg-directory"><BrowsePage kind="directory" filters={searchParams}/></div>;
}
