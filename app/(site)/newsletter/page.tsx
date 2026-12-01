import { Newsletter } from "@/components/Publication";
import { landingPageMetadata } from "@/lib/landing-page-metadata";
import { getPublication } from "@/lib/publication";

export const metadata = landingPageMetadata({
  path: "/newsletter",
  title: "Gwinnett Food & Events Newsletter",
  description: "Subscribe to the All Things Gwinnett newsletter for local food recommendations, upcoming events and stories from around Gwinnett County.",
  socialTitle: "Where to eat and what to do this weekend in Gwinnett",
  socialDescription: "Get the taco spots neighbors recommend, outings for the kids and local stories worth catching up on, all in one email.",
  image: "/social/newsletter-lawrenceville.jpg",
  imageAlt: "All Things Gwinnett Newsletter in pixel art, with a coffee and postcard overlooking Lawrenceville’s square in autumn.",
});

export default async function Page() {
  const { settings } = await getPublication();
  return (
    <main id="main" className="site-width page-content">
      <h1>Stay close to what’s happening.</h1>
      <Newsletter url={settings.newsletterUrl} />
    </main>
  );
}
