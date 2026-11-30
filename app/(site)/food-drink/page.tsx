import { landingPageMetadata } from "@/lib/landing-page-metadata";
import BrowsePage, { type Filters } from "@/components/BrowsePage";
export const revalidate = 60;
export const metadata = landingPageMetadata({
  path: "/food-drink",
  title: "Gwinnett County Restaurants & Markets",
  description: "Find where to eat and what to order in Gwinnett County, from street tacos in Lilburn to Asian markets in Duluth, with recommendations from locals.",
  socialTitle: "Where should we eat in Gwinnett tonight?",
  socialDescription: "Start with the tacos locals order in Lilburn and Buford, then find a bakery, taqueria, or market for your next stop.",
  image: "/social/food-drink.jpg",
  imageAlt: "Food & Drink from All Things Gwinnett, with a pixel-art taqueria counter and street tacos.",
});
export default function Page({ searchParams }: { searchParams: Filters }) {
  return <BrowsePage kind="food-drink" filters={searchParams} />;
}
