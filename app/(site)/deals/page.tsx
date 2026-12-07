import OfferPhoto from "@/components/OfferPhoto";
import Image from "next/image";
import Link from "next/link";
import ListingLogo from "@/components/ListingLogo";
import DealDetails from "@/components/DealDetails";
import { DirectionIcon } from "@/components/DirectionIcon";
import { activeDeal } from "@/lib/directory/deal";
import { listingPath } from "@/lib/directory/profile";
import { dealPromotions } from "@/lib/directory/promotions";
import { directoryPublic } from "@/lib/directory/public";
import { landingPageMetadata } from "@/lib/landing-page-metadata";
import "./deals.css";

export const dynamic = "force-dynamic";
export const metadata = landingPageMetadata({
  path: "/deals",
  title: "Gwinnett County Deals & Discounts",
  description: "Find offers from independent Gwinnett County businesses. Check what each deal includes and how to redeem it before you shop or book a service.",
  socialTitle: "Where can you save in Gwinnett this week?",
  socialDescription: "See what local businesses are offering and how to claim a deal directly from them. You can also find these offers in our weekly newsletter.",
  image: "/social/gwinnett-deals-shop.jpg",
  imageAlt: "A shopkeeper stands at the counter beneath an All Things Gwinnett Local Deals sign in a pixel-art neighborhood shop.",
});

export default async function Deals() {
  const featuredListing = "6da3ee14-3974-4c98-be94-5dd7771b7d5c"; // 285 Marketing
  const offers = (await directoryPublic())
    .filter(row => activeDeal(row.deal))
    .sort((a, b) => Number(b._id === featuredListing) - Number(a._id === featuredListing));
  return <main id="main" className="site-width deals-front">
    <header className="deals-hero">
      <div className="deals-intro">
        <h1>Gwinnett Deals</h1>
        <h2>{offers.length ? "Local offers you can use now." : "Local offers are coming soon."}</h2>
        <p>{offers.length ? "Explore offers from independent Gwinnett businesses. See what’s included and how to redeem each offer." : "We’re gathering offers from independent shops, restaurants, and service providers across Gwinnett. Each deal will tell you where to go and how to redeem it."}</p>
        <Link className="deals-text-link" href={offers.length ? "#current-offers" : "/#newsletter"}>{offers.length ? "See current offers" : "Get deals in the ATG newsletter"} <DirectionIcon /></Link>
      </div>
      <Image className="deals-photo" src="/images/gwinnett-deals-counter.webp" width={1080} height={720}
        sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1280px) 48vw, 600px" quality={70} priority alt="A bakery employee hands a customer a paper bag across the counter." />
    </header>
    {offers.length > 0 && <section className="deals-offers" id="current-offers"><h2>Current offers</h2>
      {offers.map(row => (
        <article key={row._id} className="offer-card">
          <div className="offer-heading">
            <h3><Link href={listingPath(row.slug)} className="hover:underline focus-visible:underline">{row.deal.title}</Link></h3>
            <Link className="deals-business" href={listingPath(row.slug)}>
              <ListingLogo src={row.logo} size={28} loading="lazy" />
              <span>{row.name}</span>
            </Link>
          </div>
          {row.deal.image && <OfferPhoto className="offer-photo" src={row.deal.image} sizes="(max-width: 699px) clamp(76px, 20vw, 110px), (max-width: 1280px) 30vw, 360px" />}
          <div className="offer-copy">
            <DealDetails deal={row.deal} />
          </div>
        </article>
      ))}</section>}
    <section className="deals-membership" aria-labelledby="business-offer">
      <div className="deals-pitch"><h2 id="business-offer">Put your offer in front of Gwinnett.</h2>
        <p>A paid ATG directory listing lets your business publish one active deal at a time. You choose the offer, the dates, and how neighbors redeem it.</p>
        <h3>Where we share your deal</h3><ul>{dealPromotions.map(text => <li key={text}>{text}</li>)}</ul>
      </div>
      <div className="deals-plan"><h3>Paid business listing</h3>
        <p className="deals-price"><strong>$1</strong><span> / month</span></p>
        <p className="deals-billing">Billed at $12 per year.</p>
        <Link className="button button-orange" href="/account?mode=signup&tier=paid">Get a paid listing <DirectionIcon /></Link>
        <Link className="deals-compare" href="/directory/submit">Compare listing plans</Link>
      </div>
    </section>
    <div className="deals-footer"><p>Already have a business listing? <Link href="/account">Manage your listing and deals</Link></p>
      <Link className="deals-text-link" href="/directory">Browse the business directory <DirectionIcon /></Link></div>
  </main>;
}
