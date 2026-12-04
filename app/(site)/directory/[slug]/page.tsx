import ListingLogo from "@/components/ListingLogo";
import DealDetails from "@/components/DealDetails";
import { DirectionIcon } from "@/components/DirectionIcon";
import AtgVerified from "@/components/AtgVerified";
import {upcomingListingEvents, occurrencePath} from "@/lib/events";
import {activeDeal} from "@/lib/directory/deal";
import IndependentProBadge from "@/components/IndependentProBadge";
import { defaultWeek } from "@/lib/directory/hours";
import OperatingHours from "@/components/OperatingHours";
import ListingCorrection from "@/components/ListingCorrection";
import DirectorySocialIcon from "@/components/DirectorySocialIcon";
import {networks} from "@/lib/directory/social";
import {notFound, permanentRedirect} from "next/navigation";
import ListingGallery from "@/components/ListingGallery";
import Link from "next/link";
import {publication,PUBLISHED,isGuide,storyHref,type Story,safeUrl} from "@/lib/publication";
import {getListing, listingCrumbs, listingPath, listingSchema} from "@/lib/directory/profile";
import {branchName} from "@/lib/directory/branch";
import {directoryMetadata} from "@/lib/directory/share";
import "../directory.css";
export const revalidate = 60;
type Props = {params:{slug:string}};
const sample = {
  _id:"sample", slug:"sample-coffee-profile", name:"Lantern & Oak Coffee",
  category:"Coffee", categories:["Cafés"], services:["Storefront","Pickup"],
  neighborhood:"Duluth",
  weeklyHours:defaultWeek().map(row => ({...row, open:row.day !== "Sunday", opens:"07:00", closes:"16:00"})),
  summary:"Espresso, cold brew, and rotating pastries in downtown Duluth. Stop in for a morning pour-over or pick up a latte on your way to work.",
  address:"Duluth Town Green, Duluth, GA", url:"https://example.com",
  instagram:"https://www.instagram.com/",facebook:"https://www.facebook.com/",tiktok:"https://www.tiktok.com/",
  logo:"/directory/lantern-oak.svg",
  gallery:[
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=1000&q=85"
  ],
  publicPhone:"(770) 555-0142"
};
const reviewListing: NonNullable<Awaited<ReturnType<typeof getListing>>> = {
  "_id": "6da3ee14-3974-4c98-be94-5dd7771b7d5c",
  "source": "local",
  "slug": "285-marketing",
  "name": "285 Marketing",
  "summary": "285 Marketing helps small businesses in Gwinnett County and metro Atlanta get found online and turn local interest into calls, bookings, and sales. We bring enterprise marketing experience to local business owners, whether you run a restaurant in Duluth, a salon in Lawrenceville, or a home service business in Buford. We design and build websites, improve your visibility on Google and in AI search, and create photos and videos that show local customers what you offer. We also set up practical AI tools that help your team create content, follow up with leads, and spend less time on repetitive work.",
  "category": "Marketing",
  "categories": [
    "Technology"
  ],
  "services": [
    "Remote / online"
  ],
  "neighborhood": "All of Gwinnett",
  "logo": "https://dmggunicmafhjarbgeoh.supabase.co/storage/v1/object/public/directory-media/7709fd6e-865f-46b2-a95a-cf466e3d15c6/a46d2579-92fd-47df-ae7a-cfcc5fe12293.png",
  "url": "https://285marketing.com/",
  "facebook": "https://www.facebook.com/285marketing",
  "linkedin": "https://www.linkedin.com/company/285-marketing/",
  "premium": true,
  "weeklyHours": [
    {
      "day": "Sunday",
      "open": false,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Monday",
      "open": true,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Tuesday",
      "open": true,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Wednesday",
      "open": true,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Thursday",
      "open": true,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Friday",
      "open": true,
      "opens": "09:00",
      "closes": "17:00"
    },
    {
      "day": "Saturday",
      "open": false,
      "opens": "09:00",
      "closes": "17:00"
    }
  ],
  "deal": {
    "code": "",
    "link": "https://285marketing.com/lp/promo/49-webpage-sub/?utm_source=all_things_gwinnett&utm_medium=referral&utm_campaign=49_websites&utm_content=deals_directory",
    "image": "https://allthingsgwinnett.com/images/285-marketing-atg-website-deal.jpg",
    "noEnd": true,
    "start": "2026-12-03",
    "terms": "Fill out the inquiry form and we’ll email you the next steps.",
    "title": "Business website for $49/month with no setup fee",
    "channel": "",
    "description": "Give customers one link to see your work, check prices, and get in touch. We write, design, and host up to five pages for your business.",
    "destination": ""
  }
};
function isReview(slug: string) {
  return process.env.VERCEL_ENV === "preview" && slug === reviewListing.slug;
}
function isSample(slug:string) {
  return process.env.VERCEL_ENV === "preview" && slug === sample.slug;
}
export async function generateMetadata({params}:Props) {
  if (isReview(params.slug)) return { ...directoryMetadata(reviewListing), robots: { index: false, follow: false } };
  if (isSample(params.slug)) return {title:"Sample coffee shop profile",robots:{index:false,follow:false}};
  const b = await getListing(params.slug);
  if (!b) notFound();
  return directoryMetadata(b);
}
export default async function Page({params}:Props) {
  const demo = isSample(params.slug);
  const b: Awaited<ReturnType<typeof getListing>> = demo ? sample : isReview(params.slug) ? reviewListing : await getListing(params.slug);
  if (!b) notFound();
  if (b.slug !== params.slug) permanentRedirect(listingPath(b.slug));
  const photo = demo ? sample.logo : b.logo;
  const listingKey = (b.source === "local" ? "local:" : "sanity:") + b._id;
  const coverage = demo ? [] : await publication.fetch<Story[]>(
    `*[${PUBLISHED} && $listingKey in relatedDirectoryListings] | order(publishedAt desc){_id,title,"slug":slug.current,format,"categories":categories[]->{title}}`,
    {listingKey}, {next:{revalidate:60}}
  );
  const website = safeUrl(b.url);
  const instagramWebsite = website && /^(?:[a-z0-9-]+\.)*(?:instagram\.com|instagr\.am)$/i.test(new URL(website).hostname.replace(/\.$/, ""));
  const destination = b.address?.trim() ? encodeURIComponent(b.address.trim()) : "";
  const phone = b.publicPhone?.trim();
  const phoneLabel = phone?.replace(/^(?:\+?1[ .-]?)?\(?(\d{3})\)?[ .-]?(\d{3})[ .-]?(\d{4})$/, "($1) $2-$3");
  const events=b.premium ? await upcomingListingEvents(b._id) : [];
  const deal = activeDeal(b.deal);
  const imagePath = deal?.image;
  const offerImage = safeUrl(imagePath?.startsWith("/") ? "https://allthingsgwinnett.com" + imagePath : imagePath);
  const booking = safeUrl(b.booking);
  const otherSocial = safeUrl(b.social);
  const socials = networks.flatMap(n=>{
    const href = safeUrl(b[n.key]);
    return href ? [{...n,href}] : [];
  });
  const tags = Array.from(new Set([b.category,...(b.categories||[]),...(b.services||[])].filter(Boolean)));
  return <main id="main" className="site-width page-content atg-profile">
    {demo ? <p className="story-label">Sample profile · Fictional business</p> : <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(listingSchema(b)).replace(/</g,"\\u003c")}}/>}
    <nav aria-label="Breadcrumb">{listingCrumbs(b).map((crumb,index,crumbs)=><span key={crumb.path}>{index>0 && <span aria-hidden="true"> / </span>}{index===crumbs.length-1 ? <span aria-current="page">{crumb.name}</span> : <Link className="text-link" href={crumb.path}>{crumb.name}</Link>}</span>)}</nav>
    <header className="listing-heading">
      <ListingLogo src={photo} size={88} />
      <div className="listing-identity">
        <h1>{branchName(b)}</h1>
        <div className="listing-meta">
          <span>{b.category || "Community directory"}</span>
          {!b.branch && b.neighborhood && <span>{b.neighborhood}</span>}
          {b.premium && <AtgVerified/>}
          {b.providerType === "independent" && <IndependentProBadge/>}
        </div>
      </div>
      {website && <a className="listing-website" href={website}>
        {instagramWebsite ? "Go to Instagram" : "Visit website"} <DirectionIcon external />
      </a>}
    </header>
    <div className="listing-columns"><div className="listing-body">
      <section aria-labelledby="listing-about"><h2 id="listing-about">About {b.name}</h2>
        <p className="listing-summary">{b.summary}</p>
        {tags.length>0 && <ul className="listing-tags" aria-label="Categories and services">{tags.map(tag=><li key={tag}>{tag}</li>)}</ul>}
      </section>
      {deal && <section className="listing-promotions" id="deals" aria-labelledby="listing-promotions-title">
        <h2 id="listing-promotions-title">Deals &amp; promotions</h2>
        <article className="listing-offer" aria-labelledby="listing-offer-title">
          <h3 id="listing-offer-title">{deal.title}</h3>
          <div className="listing-offer-details"><DealDetails deal={deal}/></div>
          {offerImage && <a className="listing-offer-image" href={offerImage}
            aria-label={`View full offer image for ${deal.title}`}>
            <img src={offerImage} width={600} height={450} alt="" />
          </a>}
        </article>
        <Link className="listing-deals-link" href="/deals">All Gwinnett deals <DirectionIcon /></Link>
      </section>}
      {events.length>0 && <section><h2>Upcoming events</h2><ul>{events.map(e=><li key={e._id+e.startsAt}><Link href={occurrencePath(e)}>{e.title}</Link> · {e.day}</li>)}</ul></section>}
      {coverage.length>0 && <section className="directory-coverage"><h2>On All Things Gwinnett</h2>
        <ul>{coverage.map(piece=><li key={piece._id}><Link href={storyHref(piece)}>
          <span>{isGuide(piece) ? "Featured in an ATG Guide" : "Mentioned on ATG"}</span>
          <strong>{piece.title}</strong>
        </Link></li>)}</ul>
      </section>}
      {!!b.gallery?.length && <ListingGallery name={b.name} photos={b.gallery} />}
    </div><aside aria-labelledby="listing-details"><h2 id="listing-details">Listing details</h2>
      {[[ "City or service area",b.neighborhood],["Address",b.address]].map(([label,value])=>value && <p key={label}><strong>{label}</strong><br/>{value}</p>)}
      <OperatingHours week={b.weeklyHours} legacy={b.hours} />
      {(phone || booking) && <section className="listing-contact">
        <h3>Contact info</h3>
        {phone && <a className="listing-phone" href={"tel:" + phone.replace(/[^+0-9]/g, "")}>
          <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.79a2 2 0 0 1-.45 2.11L8.08 9.89a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.83.56 2.79.69A2 2 0 0 1 22 16.92Z"/>
          </svg>
          <span><span className="sr-only">Call </span>{phoneLabel}</span>
        </a>}
        {booking && <a className="text-link" href={booking}>Book an appointment ↗</a>}
      </section>}
      {otherSocial && <p><a className="text-link" href={otherSocial}>Other social profile ↗</a></p>}
      {destination && <section><h3>Get directions</h3><div className="profile-links">
        <a href={"https://www.google.com/maps/dir/?api=1&destination="+destination}>Google Maps ↗</a>
        <a href={"https://maps.apple.com/?daddr="+destination}>Apple Maps ↗</a>
      </div></section>}
      {socials.length>0 && <section><h3>Social profiles</h3><div className="profile-links">{socials.map(n=>
        <a key={n.key} href={n.href}><DirectorySocialIcon network={n.key}/>{n.label}</a>)}</div></section>}
      <ListingCorrection name={branchName(b)} slug={b.slug} claimed={b.source === "local"} sample={demo || isReview(params.slug)} />
    </aside></div></main>;
}
