import { gunzipSync } from "node:zlib";
import { DiningDetour, DiningMenu, DiningStop, diningBlocks, diningGuideSlug } from "@/components/DiningGuide";
import {publisher} from "@/lib/publisher";
import { BudgetFigures } from "@/components/BudgetFigures";
import { mallGuideDatasets } from "@/lib/mall-guide-datasets";
import { chartFigures, StoryDataChart } from "@/components/StoryDataChart";
import { StoryFaq } from "@/components/StoryFaq";
import SchoolsFeature from "@/components/schools/SchoolsFeature";
import Link from "next/link";
import { GameEventTable } from "@/components/GameEventTable";
import { upcomingGameEvents } from "@/lib/events";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import type { Metadata } from "next";
import {
  publication,
  PUBLISHED,
  STORY_FIELDS,
  storyLabel,
  storyAuthor,
  imageUrl,
  safeUrl,
  type Story,
} from "@/lib/publication";
import "@/styles/story-guide.css";
import { RecruitDirectory, RecruitSchoolTotals, StoryCallout } from "@/components/StoryCallout";
import { StoryByline } from "@/components/StoryByline";
import { StoryImage } from "@/components/Publication";
import { cache } from "react";
import { tacoGuideSchema, type GuideRestaurant } from "@/lib/taco-guide-schema";
import {groupGuideSources, GuideSourceGroup, GuideImage, GuideLeadImage, GuideMenu, MallGuideFigure} from "@/components/MallGuide";
import previewBudget from "@/lib/budget-preview.json";
const mallSlug = "gwinnett-place-mall-redevelopment";
export const revalidate = 60;
const getStory = cache((slug: string) => {
  if (process.env.VERCEL_ENV === "preview" && slug === "christmas-lights-gwinnett-county") {
    return Promise.resolve<Story & {guideRestaurants?: GuideRestaurant[]}>(JSON.parse("{\"_id\":\"atg-christmas-lights-gwinnett-2026\",\"title\":\"Where to See Christmas Lights in Gwinnett County in 2026\",\"excerpt\":\"Start with a drive through Hidden Falls, walk the yard at Christmas on Amberwood, or pick a night for Lawrenceville Lights. Here are the addresses, dates and map.\",\"slug\":\"christmas-lights-gwinnett-county\",\"section\":\"things-to-do\",\"format\":\"guide\",\"mainImage\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-6ec249f11ce02922637e8f27ea5e57db38c76bec-2048x1542-jpg\"},\"alt\":\"Purple light trees and strings of lights along a residential street in Hidden Falls, Buford\",\"caption\":\"Hidden Falls in Buford, photographed in December 2026.\",\"credit\":\"All Things Gwinnett\"},\"location\":\"Gwinnett County, GA\",\"publishedAt\":\"2026-12-08T02:45:00Z\",\"estimatedReadingTime\":6,\"body\":[{\"_type\":\"tldr\",\"_key\":\"quick\",\"heading\":\"TLDR\",\"points\":[\"For a neighborhood drive, enter Hidden Falls at Camp Branch Road and Hidden Falls Drive in Buford.\",\"For a free scheduled drive-through, Lawrenceville Lights runs December 10–12 and 17–19 from 6 to 8:30 p.m.\",\"For a walk, choose Christmas on Amberwood for a free front-yard display or The Light Park at Gwinnett Field for a ticketed outing.\"]},{\"_type\":\"block\",\"_key\":\"b3\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s2\",\"text\":\"Even the mailbox gets Christmas lights in Hidden Falls. A few doors down, a Grinch in a Santa suit stands almost as tall as the first-floor windows. What makes the Buford neighborhood worth a drive is the stretch between those houses: strands of white lights follow the bare branches around the bend, and the next yard comes into view before the last one disappears.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b6\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s5\",\"text\":\"Start in Hidden Falls, Buford\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b9\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s8\",\"text\":\"Put Hidden Falls Drive and Camp Branch Road into your map. Take the turn onto Hidden Falls Drive and follow the decorated streets from your car. Look high for the strings in the trees and low for the little blue snowman beside a yard full of gold reindeer. Our photos show several neighboring homes lit up this December. Each household sets its own hours, so aim for early evening and keep driveways clear as you pass.\",\"marks\":[]}]},{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-f2e2db55c40133e616e957bbb7ec5f4a50911dcd-2048x1542-jpg\"},\"_key\":\"i3\",\"alt\":\"Santa and a mailbox wrapped in multicolored lights in Hidden Falls\",\"caption\":\"Hidden Falls, Buford. The candy canes around this mailbox are easier to spot from the passenger seat.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/f2e2db55c40133e616e957bbb7ec5f4a50911dcd-2048x1542.jpg\"},{\"_type\":\"block\",\"_key\":\"b16\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l12\",\"href\":\"https://lightsgwinnett.davidmonsour.com/\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s11\",\"text\":\"If everyone in the back seat wants one more stop, pick it before you leave the subdivision. David Monsour shared \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s13\",\"text\":\"Santa’s GPS\",\"marks\":[\"l12\"]},{\"_type\":\"span\",\"_key\":\"s15\",\"text\":\" with All Things Gwinnett. Enter your starting point, select the displays you want, and the planner puts them in driving order. You can include the trip home, too.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b19\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s18\",\"text\":\"A walk through Christmas on Amberwood in Lawrenceville\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b22\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s21\",\"text\":\"At 371 Amberwood Drive, the hosts invite visitors into the yard. Their 2026 listing counts about 30,000 lights and gives the season as December 1 through January 1. Admission is free. The family collects donations for Daffy’s Pet Soup Kitchen, and Santa visits on Fridays and Saturdays in December for free pictures.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b25\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s24\",\"text\":\"Published opening times differ by half an hour. Check the host’s latest update before making a special trip for Santa, especially if you need parking close to the house.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b28\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s27\",\"text\":\"Snellville and Duluth lights you can add to the drive\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b33\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l31\",\"href\":\"https://www.bigredbulb.com/display/oma-and-opas-wonderland/\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s30\",\"text\":\"In Snellville’s Kensington subdivision, Oma and Opa’s Wonderland is at 1061 Kenmore Way. The family decorates in memory of their grandparents and lists 5,000 lights for December 1–31. They haven’t posted nightly hours. If you’re already nearby, it makes an easy drive-by. \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s32\",\"text\":\"Family display listing\",\"marks\":[\"l31\"]}]},{\"_type\":\"block\",\"_key\":\"b36\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s35\",\"text\":\"Across the county, Duluth’s Christmas House is at 2929 Mockingbird Circle. The Hernandez family has decorated here since 2017. The house appears on this year’s map, but the hosts’ current visiting hours and walk-up arrangements are unconfirmed. View it from the street unless the family posts a different invitation.\",\"marks\":[]}]},{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-5fa8f31f65d45d258805ce907e40805846dfb839-2048x1542-jpg\"},\"_key\":\"i4\",\"alt\":\"A tall Grinch and two snowmen beside a blue-lit porch in Hidden Falls\",\"caption\":\"Back in Hidden Falls, a Grinch in a Santa suit keeps watch beside the porch.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/5fa8f31f65d45d258805ce907e40805846dfb839-2048x1542.jpg\"},{\"_type\":\"block\",\"_key\":\"b39\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s38\",\"text\":\"One address to cross off this year’s Grayson route is Lights on Linstone. The show is taking 2026 off. Older guides still turn up in search with hours and an FM frequency from a previous season.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b42\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s41\",\"text\":\"Two free Lawrenceville shows with dates you can plan around\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b47\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l45\",\"href\":\"https://allthingsgwinnett.com/events/lawrenceville-lights-2026-12-10?date=2026-12-10\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s44\",\"text\":\"For a night when everyone can stay buckled in, head to the Lawrenceville First United Methodist Church campground at 700 Braselton Highway. Lawrenceville Lights runs December 10–12 and 17–19, from 6 to 8:30 p.m. It’s free. Use the campground address in your GPS so you don’t end up at the downtown church. \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s46\",\"text\":\"Lawrenceville Lights on the ATG calendar\",\"marks\":[\"l45\"]}]},{\"_type\":\"block\",\"_key\":\"b52\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l50\",\"href\":\"https://cbchurch.net/events/story-of-lights-live-event/\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s49\",\"text\":\"On the Grayson side of Lawrenceville, Cornerstone Baptist Church puts a narrated Christmas story to 9,000 lights at 1400 Grayson Highway. Friday, December 11 is the drive-in version, with a show every 17 minutes from 7 to 9 p.m. Saturday, December 12 is the live event from 6 to 8 p.m., with animals and s’mores. Pick Friday to stay in the car or Saturday to get out with the kids. \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s51\",\"text\":\"Cornerstone’s Story of Lights\",\"marks\":[\"l50\"]}]},{\"_type\":\"block\",\"_key\":\"b55\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s54\",\"text\":\"The Light Park at Gwinnett Field is a walk-through\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b58\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s57\",\"text\":\"The distinction matters if you have a sleeping toddler in the back. At 2500 Buford Drive in Lawrenceville, you park and walk the accessible route through the lights. Tickets are per person, parking is free, and children 2 and under get in free. The season runs through January 3.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b69\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l61\",\"href\":\"https://www.thelightpark.com/location/walk-thru/lawrenceville\"},{\"_type\":\"link\",\"_key\":\"l65\",\"href\":\"https://allthingsgwinnett.com/events/the-light-park-at-gwinnett-field-2026-12-07\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s60\",\"text\":\"Regular hours are 6–9 p.m. Sunday through Thursday and 6–10 p.m. Friday and Saturday. The park lists longer hours December 18–27 and December 31 (until 11 p.m.) and December 28–30 (until 10 p.m.). Last entry is half an hour before closing. Choose your date on the \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s62\",\"text\":\"operator’s ticket calendar\",\"marks\":[\"l61\"]},{\"_type\":\"span\",\"_key\":\"s64\",\"text\":\" or save \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s66\",\"text\":\"ATG’s Light Park listing\",\"marks\":[\"l65\"]},{\"_type\":\"span\",\"_key\":\"s68\",\"text\":\".\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b72\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s71\",\"text\":\"Downtown lights, carriage rides and tree lightings\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b81\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l75\",\"href\":\"https://www.norcrossga.net/2270/Carriage-Rides\"},{\"_type\":\"link\",\"_key\":\"l79\",\"href\":\"https://www.norcrossga.net/CivicAlerts.aspx?AID=2078\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s74\",\"text\":\"In Norcross you can see the lights in Thrasher Park before the tree lighting itself. Rain moved that ceremony to Sunday, December 13 at 5:30 p.m. For a free carriage ride, head behind 45 South Café, 45 South Peachtree Street, on December 10, 11, 17 or 18 from 6:30 to 8:30 p.m. The rides and the rescheduled ceremony fall on different nights. \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s76\",\"text\":\"City carriage schedule\",\"marks\":[\"l75\"]},{\"_type\":\"span\",\"_key\":\"s78\",\"text\":\" · \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s80\",\"text\":\"Tree lighting update\",\"marks\":[\"l79\"]}]},{\"_type\":\"block\",\"_key\":\"b86\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l84\",\"href\":\"https://cityofsugarhill.com/events/event/holiday-celebration/\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s83\",\"text\":\"Saturday, December 12 gives you two downtown options. Peachtree Corners holds Holiday Glow on the Town Green, 5140 Town Center Boulevard, from 5 to 8 p.m. In Sugar Hill, start at The Landing, 4985 West Broad Street, for vendors, free cocoa and Santa photos, then walk toward The Bowl. Sugar Hill’s celebration runs 5–9 p.m. \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s85\",\"text\":\"Sugar Hill event details\",\"marks\":[\"l84\"]}]},{\"_type\":\"block\",\"_key\":\"b89\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s88\",\"text\":\"For a shorter stop after dinner in downtown Lawrenceville, walk over to the Historic Courthouse tree at 185 West Crogan Street. You can see it from the square without committing to a second ticket or a trip out to the ballpark.\",\"marks\":[]}]},{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-7fbbd6ed4c5dfe215c4ec82ffa21d5af21bbacd6-2048x1542-jpg\"},\"_key\":\"i5\",\"alt\":\"Blue cone-shaped trees and illuminated deer on a Hidden Falls lawn\",\"caption\":\"Hidden Falls, Buford. A blue snowman stands at the far right of the reindeer display.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/7fbbd6ed4c5dfe215c4ec82ffa21d5af21bbacd6-2048x1542.jpg\"},{\"_type\":\"block\",\"_key\":\"b92\",\"style\":\"h2\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s91\",\"text\":\"What else is on Santa’s GPS?\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b99\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"l95\",\"href\":\"https://lightsgwinnett.davidmonsour.com/\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"s94\",\"text\":\"The \",\"marks\":[]},{\"_type\":\"span\",\"_key\":\"s96\",\"text\":\"full route planner\",\"marks\":[\"l95\"]},{\"_type\":\"span\",\"_key\":\"s98\",\"text\":\" includes 11 stops across nine areas. Alongside the displays above, it pins a community submission at 4551 Lucerne Lane SW in Lilburn and two Loganville stops: the Town Green tree at 235 Main Street and a home at 217 Chad Lane. We haven’t confirmed nightly hours for either residential pin. Loganville spans the county line, so check the distance from your starting point.\",\"marks\":[]}]},{\"_type\":\"block\",\"_key\":\"b102\",\"style\":\"normal\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"s101\",\"text\":\"If you’re heading farther out, the same map includes downtown Monroe’s Town Green at 306 South Madison Avenue, A Whole Lot of Christmas at 1833 Smokerise Summit in the Stone Mountain area, and the Grand Reunion neighborhood at Reunion Way and Friendship Road in Hoschton. Select just the stops on your side of town. A couple of nearby streets leave more time to slow down for the house where somebody wrapped every last branch.\",\"marks\":[]}]}],\"seo\":{\"title\":\"Christmas Lights in Gwinnett County: 2026 Map and Addresses\",\"description\":\"Find 2026 Christmas lights in Buford, Lawrenceville, Snellville, Duluth and Norcross. Plan a neighborhood drive with Santa’s GPS or pick a free walk-through.\",\"ogTitle\":\"Where to drive or walk for Christmas lights in Gwinnett\",\"ogDescription\":\"Start with a drive through Hidden Falls, walk the yard at Christmas on Amberwood, or pick a night for Lawrenceville Lights. Here are the addresses, dates and map.\",\"ogImage\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-6ec249f11ce02922637e8f27ea5e57db38c76bec-2048x1542-jpg\"},\"alt\":\"Purple light trees and strings of lights along a residential street in Hidden Falls, Buford\",\"caption\":\"Hidden Falls in Buford, photographed in December 2026.\",\"credit\":\"All Things Gwinnett\"}},\"image\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-6ec249f11ce02922637e8f27ea5e57db38c76bec-2048x1542-jpg\"},\"alt\":\"Purple light trees and strings of lights along a residential street in Hidden Falls, Buford\",\"caption\":\"Hidden Falls in Buford, photographed in December 2026.\",\"credit\":\"All Things Gwinnett\"},\"categories\":[]}"));
  }
  if (process.env.VERCEL_ENV === "preview" && slug === diningGuideSlug) {
    const snapshot = process.env.ATG_GUIDE_PREVIEW_JSON;
    if (snapshot) {
      const json = snapshot.startsWith("gzip:") ? gunzipSync(Buffer.from(snapshot.slice(5), "base64")).toString("utf8") : snapshot;
      const preview: Story & {guideRestaurants?: GuideRestaurant[]} = JSON.parse(json);
      if (preview.slug === slug) return preview;
    }
  }
  const selector = slug === diningGuideSlug ? '_id == "atg-jamaican-restaurants-gwinnett"' : "slug.current==$slug";
  return process.env.VERCEL_ENV === "preview" && slug === "gwinnett-county-2027-budget-explained"
    ? Promise.resolve<Story & {guideRestaurants?: GuideRestaurant[]}>(previewBudget)
    : publication.fetch<(Story & {guideRestaurants?: GuideRestaurant[]}) | null>(
    `*[${PUBLISHED} && ${selector}][0]{${STORY_FIELDS},seo,_id == "atg-street-tacos-gwinnett" => {"guideRestaurants": *[_type == "business" && ("sanity:" + _id) in ^.relatedDirectoryListings]{name,address,"slug":slug.current}},body[]{...,"imageUrl":asset->url,markDefs[]{...,"internalSlug":internal->slug.current}}}`,
    { slug },
    { next: { revalidate: 60 } },
  );
});
export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const s = await getStory(params.slug);
  if (!s) return { title: "Story not found" };
  const seo = s.seo;
  const description = seo?.description || s.excerpt;
  const socialTitle = seo?.ogTitle || seo?.title || s.title;
  const socialDescription = seo?.ogDescription || description;
  const socialImage = imageUrl(seo?.ogImage, 1200, 630, "jpg");
  const image = socialImage || imageUrl(s.image, 1200, 630, "jpg");
  const images = image ? [{
    url: image,
    alt: socialImage ? seo?.ogImage?.alt : s.image?.alt,
    width: 1200,
    height: 630,
  }] : undefined;
  const path = `/stories/${encodeURIComponent(params.slug)}`;
  return {
    title: seo?.title ? { absolute: seo.title } : s.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      siteName: "All Things Gwinnett",
      title: socialTitle,
      description: socialDescription,
      url: path,
      publishedTime: s.publishedAt,
      modifiedTime: s.updatedAt,
      images,
    },
    ...(seo && { twitter: { card: "summary_large_image", title: socialTitle, description: socialDescription, images } }),
  };
}
type GuideSpan = {text: string; marks?: string[]};
function RestaurantLinks({spans, marks}: {spans: GuideSpan[]; marks: { _key: string; href?: string }[]}) {
  const links = spans.flatMap(span => {
    const href = safeUrl(marks.find(mark => span.marks?.includes(mark._key))?.href);
    return href ? [{label: span.text.trim(), href}] : [];
  });
  const ratings = links.filter(link => /^(Google|Yelp)\b/.test(link.label));
  const actions = links.filter(link => !ratings.includes(link));
  return <div style={{fontSize:"1rem", marginBlock:"0.45rem"}}>
    {ratings.map(({label,href}) => {
      const [provider] = label.split(" ");
      const score = label.match(/([\d.]+)\/5/);
      const detail = score ? label.slice(label.indexOf(score[0]) + score[0].length).trim() : label.slice(provider.length).trim();
      return <div key={href} data-review-provider={provider} style={{maxWidth:"34rem",borderBottom:"1px solid #dedbd4"}}>
        <a href={href} aria-label={label} style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"0.5rem",minHeight:44,paddingBlock:4,color:"inherit",textDecoration:"none"}}>
          <strong style={{minWidth:"3.75rem"}}>{provider}</strong>
          {score && <><span aria-hidden="true" style={{position:"relative",color:"#cac6bc",lineHeight:1,whiteSpace:"nowrap"}}>★★★★★<span style={{position:"absolute",inset:"0 auto 0 0",width:Number(score[1])*20+"%",overflow:"hidden",color:"#96600e"}}>★★★★★</span></span><b>{score[1]}/5</b></>}
          <small>{detail}</small>
        </a>
      </div>;
    })}
    <div style={{display:"flex",alignItems:"center",gap:"1rem",flexWrap:"wrap"}}>
      {actions.map(({href,label}) => {
        const icon = label==="🌐" ? "Website" : label==="ⓕ" ? "Facebook" : undefined;
        return <a key={href} href={href} title={icon} aria-label={icon} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",minHeight:44,minWidth:icon?44:undefined,fontSize:"0.95rem"}}>
          {icon==="Website" ? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg> : icon==="Facebook" ? <b aria-hidden="true">ⓕ</b> : label}
        </a>;
      })}
    </div>
  </div>;
}

function StorySummary({ value }: { value: { heading?: string; points?: string[] } }) {
  return (
    <aside className="story-summary" aria-label="Article summary">
      <h2>{value.heading || "TL;DR"}</h2>
      <ul>{value.points?.map(point => <li key={point}>{point}</li>)}</ul>
    </aside>
  );
}

export default async function Page({ params }: { params: { slug: string } }) {
  const story = await getStory(params.slug);
  if (!story) notFound();
  if (story._id === "gcps-schools-since-2004") return <SchoolsFeature story={story} />;
  const mallGuide = story.slug === mallSlug;
  const diningGuide = story._id === "atg-jamaican-restaurants-gwinnett" || params.slug === diningGuideSlug;
  const topics = story.gameTopics || [];
  const hasCalendar = topics.length > 0 && story.body?.some(block => block._type === "upcomingGameEvents");
  const nextEvents = hasCalendar ? (await upcomingGameEvents(topics)).slice(0, 5) : [];
  const canonical = "https://allthingsgwinnett.com/stories/" + encodeURIComponent(params.slug);
  let inSources = false;
  const isHolidayGuide = story._id === "atg-gwinnett-thanksgiving-holiday-hacks-2026";
  const headingLogos = new Map<string, string>();
  const body = (story.body || []).filter((block, index, blocks) => {
    const heading = blocks[index - 1];
    if (isHolidayGuide && block._type === "image" && block.imageUrl && !block.caption &&
        /\blogo\b/i.test(block.alt || "") && heading?._type === "block" && heading.style === "h3") {
      headingLogos.set(heading._key, block.imageUrl);
      return false;
    }
    return !(mallGuide && block._key === "hero-original");
  });
  const mallLeadImage = mallGuide && (story.body?.find(block => block._key === "hero-original")?.imageUrl || imageUrl(story.image));
  const mallNoteIds = new Set(mallGuide ? body.filter(block => block._key.startsWith("note-")).map(block => block._key) : []);
  const mallSource = (key: string) => body.find(block => block._key === key)?.markDefs?.[0]?.href;
  const recruitTables = body.filter(block => block._type === "callout" && ["recruit-table-0", "recruit-table-1"].includes(block._key));
  const recruitTransition = recruitTables.some(table => table._key === "recruit-table-1")
    ? body.find(block => block._key === "recruit-transition") : undefined;
  const articleBody = body.filter(block => block !== recruitTransition).map((block: any) => {
    if (block._type !== "block") return block;
    if (isHolidayGuide && block.style === "normal" &&
        block.markDefs?.some((mark: { href?: string }) => mark.href?.startsWith("https://www.google.com/maps"))) {
      return { ...block, children: block.children.map((span: { _type: string; text?: string; marks?: string[] }) =>
        span._type === "span" && !span.marks?.length && /^\d{3}-\d{3}-\d{4}$/.test(span.text || "")
          ? { ...span, _type: "directoryPhone" } : span) };
    }
    if (/^h[1-6]$/.test(block.style)) {
      const heading = (block.children || []).map((span: any) => span.text || "").join("").trim();
      inSources = /^(sources?|references|methods and sources|sources and methodology)[:.]?$/i.test(heading);
    }
    if ((!inSources && !/^source-\d+$/.test(block._key)) || !block.markDefs?.length) return block;
    return { ...block, markDefs: block.markDefs.map((mark: any) => ({ ...mark, sourceEntry: true })) };
  });
  const notesStart = story.guideRestaurants ? articleBody.findIndex(block =>
    block.style === "h2" && block.children?.some((span: GuideSpan) => span.text === "Sources and methodology")
  ) : -1;
  const mainBody = notesStart < 0 ? articleBody : articleBody.slice(0, notesStart);
  const leadSummary = (isHolidayGuide || mallGuide) && articleBody[0]?._type === "tldr" ? articleBody[0] : undefined;
  const readingBlocks = leadSummary ? mainBody.slice(1) : mainBody;
  const figureMetadata: Record<string, { name?: string; creator?: string; description: string; period: string; variables: string[]; sources: string[] }> = story._id === "d74a7eb1-dd41-4b97-b316-ea5d72d3e60c" ? {
  "cityPop": {
    "description": "July 2025 population estimates for each municipality’s Gwinnett residents and unincorporated Gwinnett.",
    "period": "2025-07-01",
    "variables": [
      "Resident population"
    ],
    "sources": [
      "source-20"
    ]
  },
  "cityRace": {
    "description": "Counts and percentages by Hispanic origin and non-Hispanic race within the Gwinnett portion of each city.",
    "period": "2020-04-01",
    "variables": [
      "Resident population",
      "Population share by race and Hispanic origin"
    ],
    "sources": [
      "source-21"
    ]
  },
  "gw6": {
    "description": "Gwinnett County decennial population counts and the July 2025 population estimate.",
    "period": "1970/2025",
    "variables": [
      "Resident population"
    ],
    "sources": [
      "source-1",
      "source-2",
      "source-3"
    ]
  },
  "gw24": {
    "description": "Components of annual population change in Gwinnett County, measured in residents.",
    "period": "2024-07-01/2025-07-01",
    "variables": [
      "Net domestic and international migration",
      "Natural increase",
      "Residual adjustment"
    ],
    "sources": [
      "source-7"
    ]
  },
  "gw30": {
    "description": "Percentages of Gwinnett residents by race and Hispanic origin in 1990, 2010 and 2020.",
    "period": "1990/2020",
    "variables": [
      "Population share by race and Hispanic origin"
    ],
    "sources": [
      "source-9",
      "source-19"
    ]
  }
} : story._id === "acb4b18b-db6b-4fa1-a004-a4d373dca55b" ? {
  "recruit-school-counts": {
    name: "Gwinnett Division I prospects by high school and graduation class",
    creator: "All Things Gwinnett",
    description: "Counts of listed athletes with documented Division I offers, commitments or signings, grouped by high school and graduating class.",
    period: "2026-11-28",
    variables: ["High school", "Class of 2027 athlete count", "Classes of 2028 through 2030 athlete count", "Total athlete count"],
    sources: []
  },
  "recruit-table-0": {
    "name": "Gwinnett County Division I recruits, Class of 2027",
    "creator": "All Things Gwinnett",
    "description": "Gwinnett County high school athletes in the class of 2027 with documented Division I offers, commitments or signings, recruiting ratings and available state and national rankings.",
    "period": "2026-11-28",
    "variables": [
      "College decision",
      "Recruiting rating",
      "Georgia rank",
      "National rank"
    ],
    "sources": [
      "source-1",
      "source-3",
      "source-4",
      "source-5",
      "source-6",
      "source-7",
      "source-8"
    ]
  },
  "recruit-table-1": {
    "name": "Gwinnett County Division I prospects, Classes of 2028 through 2030",
    "creator": "All Things Gwinnett",
    "description": "Selected Gwinnett underclassmen with documented Division I offers or commitments, listed by class, school, sport, college and available ranking.",
    "period": "2026-11-28",
    "variables": [
      "Graduation class",
      "College offer or commitment",
      "Recruiting rating",
      "Georgia rank",
      "National rank"
    ],
    "sources": [
      "source-10",
      "source-11",
      "source-12",
      "source-13",
      "source-14",
      "source-16"
    ]
  },
  "national-counties": {
    "creator": "Gridpex",
    "description": "National ranks for the ten highest-ranked counties and two selected peers in Gridpex’s hometown-based, star-weighted football recruiting data from 2010 through 2026.",
    "period": "2010/2026",
    "variables": [
      "National county rank"
    ],
    "sources": [
      "source-19"
    ]
  },
  "alumni-table": {
    "creator": "All Things Gwinnett",
    "description": "Selected Gwinnett high school alumni by sport, position or event, high school and graduating year from 2000 through 2026.",
    "period": "2000/2026",
    "variables": [
      "Graduation year",
      "Sport",
      "Position or event",
      "High school"
    ],
    "sources": [
      "source-17",
      "source-20",
      "source-21"
    ]
  }
} : {};
  const datasets: Record<string,unknown>[] = (story.body || []).filter(block => figureMetadata[block._key]?.description && (
    block._type === "callout" || (block._type === "image" && chartFigures[block.asset?._ref])
  )).map(block => {
    const url = canonical + "#" + encodeURIComponent(block._key);
    const citations = (figureMetadata[block._key].sources as string[]).map(key =>
      story.body?.find(source => source._key === key)?.markDefs?.[0]?.href
    ).filter(Boolean);
    const recruitTable = recruitTables.find(table => table._key === block._key);
    const athletes = recruitTable && Array.isArray(recruitTable.body)
      ? recruitTable.body.slice(1).flatMap((row: { children?: { text?: string }[] }) => {
          const cells = row.children?.map(span => span.text || "").join("").split("\n");
          if (!cells?.[0]?.trim()) return [];
          const younger = block._key === "recruit-table-1";
          const [school, sport, status, college] = cells.slice(younger ? 2 : 1);
          const description = [school, younger ? cells[1] : "2027", sport, status, college].filter(Boolean).join(" · ");
          return [{ "@type": "Person", name: cells[0].trim(), description }];
        })
      : [];
    return {
      "@type": "Dataset",
      "@id": url,
      url,
      name: figureMetadata[block._key].name || block.heading || chartFigures[block.asset._ref].title,
      description: figureMetadata[block._key].description,
      temporalCoverage: figureMetadata[block._key].period,
      spatialCoverage: { "@type": "Place", name: block._key === "national-counties" ? "United States" : story.location },
      ...(athletes.length > 0 && { mainEntity: {
        "@type": "ItemList", "@id": url + "-list", name: figureMetadata[block._key].name,
        itemListOrder: "https://schema.org/ItemListUnordered", numberOfItems: athletes.length,
        itemListElement: athletes,
      } }),
      variableMeasured: figureMetadata[block._key].variables,
      citation: citations,
      ...(block._key === "recruit-school-counts" && { isBasedOn: recruitTables.map(table => ({ "@id": canonical + "#" + table._key })) }),
      ...(figureMetadata[block._key].creator && { creator: { "@type": "Organization", name: figureMetadata[block._key].creator } }),
    };
  });
  if (mallGuide) {
    for (const block of body) {
      const metadata = mallGuideDatasets[block._key];
      if (!metadata || block._type !== "callout") continue;
      const url = canonical + "#" + block._key;
      datasets.push({ "@type": "Dataset", "@id": url, url, ...metadata });
    }
  }
  const budgetGuide = story.slug === "gwinnett-county-2027-budget-explained";
  if (budgetGuide && body.some(block => block._key === "budget-comparison")) {
    datasets.push({ "@type": "Dataset", "@id": canonical + "#budget-comparison", url: canonical + "#budget-comparison",
      name: "Gwinnett County adopted and proposed spending by category",
      description: "Rounded 2026 adopted and 2027 proposed operating, capital and total budgets in millions of dollars.",
      temporalCoverage: "2026/2027", variableMeasured: ["Operating budget", "Capital improvements budget", "Total budget"],
      citation: body.flatMap(block => block.markDefs || []).map(mark => mark.href).filter(href => href?.includes("/story-details/"))
    });
  }
  const structured = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": canonical,
    ...(datasets.length > 0 && { hasPart: datasets }),
    headline: story.title,
    description: story.excerpt,
    mainEntityOfPage: canonical,
    datePublished: story.publishedAt,
    dateModified: story.updatedAt,
    image: imageUrl(story.image) || undefined,
    author: storyAuthor(story.author),
    publisher,
    ...(mallGuide && {isAccessibleForFree:true, about:{"@type":"Place",name:"Gwinnett Place Mall",address:{"@type":"PostalAddress",addressLocality:"Duluth",addressRegion:"GA",addressCountry:"US"}}}),
    ...(story.guideRestaurants && { ...tacoGuideSchema(canonical, story.title, body, story.guideRestaurants), "@id": canonical + "#article" }),
  };
  const guideSchema = mallGuide || budgetGuide ? [
    structured,
    {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
      {"@type":"ListItem",position:1,name:"Home",item:"https://allthingsgwinnett.com/"},
      {"@type":"ListItem",position:2,name:"Local life",item:"https://allthingsgwinnett.com/local-life"},
      {"@type":"ListItem",position:3,name:story.title,item:canonical}
    ]},
    {"@context":"https://schema.org","@type":"FAQPage","@id":canonical+"#questions",
      mainEntity:body.find(block=>block._type==="faq")?.items?.map((item:{question:string;answer:{children:{text:string}[]}[]})=>({
        "@type":"Question",name:item.question,acceptedAnswer:{"@type":"Answer",text:item.answer.map(row=>row.children.map(span=>span.text).join("")).join(" ")}
      }))}
  ] : structured;
  return (
    <main id="main" className="site-width page-content">
      <article className={mallGuide ? "article mall-guide" : diningGuide ? "article dining-guide" : "article"}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(guideSchema).replace(/</g, "\\u003c") }} />
        <header>
          {mallGuide && <nav aria-label="Breadcrumb" className="mall-crumbs"><Link href="/">Home</Link> / <Link href="/local-life">Local life</Link> / Gwinnett Place Mall</nav>}
          {story.guideRestaurants ? <nav aria-label="Breadcrumb" style={{display:"flex",flexWrap:"wrap",alignItems:"baseline",gap:"0.45rem",fontSize:"0.875rem",marginBottom:"1rem"}}><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/food-drink">Food &amp; drink</Link><span aria-hidden="true">/</span><span aria-current="page">{story.title}</span></nav> : <p className="story-label">{storyLabel(story)}</p>}
          <h1>{story.title}</h1>
          {story.excerpt && <p className="lead-deck">{story.excerpt}</p>}
          <p className="byline"><StoryByline story={story} /></p>
          {diningGuide && <DiningMenu blocks={readingBlocks} />}
          {leadSummary && <div className="article-body"><StorySummary value={leadSummary} /></div>}
          {mallLeadImage ? <GuideLeadImage original={mallLeadImage} alt={story.image?.alt} caption={story.image?.caption} /> : diningGuide ? (
            <figure className="dining-lead">
              <StoryImage story={story} priority quality={70} sizes="(max-width: 760px) calc(100vw - 40px), 760px" />
              {(story.image?.caption || story.image?.credit) && <figcaption>{[story.image?.caption, story.image?.credit].filter(Boolean).join(" · ")}</figcaption>}
            </figure>
          ) : <StoryImage story={story} priority quality={70} sizes="(max-width: 760px) calc(100vw - 40px), 760px" />}
          {!diningGuide && story.image?.credit && (
            <p className="quiet">Photo: {story.image.credit}</p>
          )}
        </header>
        <div className="article-body">
          {mallGuide && <GuideMenu blocks={articleBody} />}
          <PortableText
            value={mallGuide ? groupGuideSources(readingBlocks) : diningGuide ? diningBlocks(readingBlocks) : readingBlocks}
            components={{
              block: {
                h2: ({children,value}) => {
                  if (mallGuide || diningGuide) return <h2 id={value._key}>{children}</h2>;
                  const heading = value.children?.map(span => String(span.text || "")).join("") || "";
                  if (!story.guideRestaurants || !/^\d+\. /.test(heading) || !heading.includes(" | ")) return <h2>{children}</h2>;
                  const [name, detail] = heading.split(" | ");
                  return <h2>{name}<small style={{display:"block",fontSize:"1rem",fontWeight:500,marginTop:6}}>{detail}</small></h2>;
                },
                h3: ({ children, value }) => {
                  const logo = headingLogos.get(value._key);
                  return logo ? (
                    <h3 className="story-business-heading">
                      <img src={logo} alt="" loading="lazy" decoding="async" />
                      <span>{children}</span>
                    </h3>
                  ) : <h3>{children}</h3>;
                },
                normal: ({children,value}) => story.guideRestaurants && value.children?.some(s => /^Google ★|^Go to the Directory$/.test(String(s.text || "").trim()))
                  ? <RestaurantLinks spans={value.children.map(s => ({text:String(s.text || ""),marks:Array.isArray(s.marks) ? s.marks : []}))} marks={(value.markDefs || []).map(m => ({_key:m._key,href:typeof m.href === "string" ? m.href : undefined}))}/>
                  : mallGuide && mallNoteIds.has(value._key) ? <p className="mall-figure-note" id={value._key}>{children}</p>
                  : diningGuide && value._key === "dining-rating-note" ? <p className="dining-method">{children}</p>
                  : <p id={/^source-\d+$/.test(value._key) ? value._key : undefined}>{children}</p>,
              },
              marks: {
                link: ({ children, value }) => {
                  const anchor = (value?.href || "").replace(canonical, "");
                  if (/^#source-\d+$/.test(anchor)) return <sup><a href={anchor}>{children}</a></sup>;
                  if (/^#[\w-]+$/.test(anchor)) return <a style={value?.sourceEntry ? { fontSize: "0.875rem" } : undefined} href={anchor}>{children}</a>;
                  if (mallGuide && /^\/(?![\/\\])/.test(value?.href || "")) return <Link href={value.href}>{children}</Link>;
                  const href = value?.internalSlug
                    ? `/stories/${encodeURIComponent(value.internalSlug)}`
                    : safeUrl(value?.href);
                  return href ? <a style={value?.sourceEntry ? { fontSize: "0.875rem", overflowWrap: "anywhere" } : undefined} href={href} target={/^https?:/.test(href) ? "_blank" : undefined} rel="noopener noreferrer">{children}</a> : <>{children}</>;
                },
              },
              types: {
                diningStop: DiningStop,
                diningDetour: DiningDetour,
                mallSourceGroup: ({value}) => <GuideSourceGroup value={value} />,
                directoryPhone: ({ value }) => <a href={"tel:+1" + value.text.replace(/-/g, "")}>{value.text}</a>,
                faq: ({value}) => <StoryFaq value={value} omitHeading={mallGuide}/>,
                upcomingGameEvents: ({ value }) => hasCalendar ? (
                  <section>
                    <h2>{value.heading || "Upcoming events"}</h2>
                    <GameEventTable events={nextEvents} caption="Next five events" />
                    {topics.includes("pokemon") && <p><Link className="button button-orange" href="/events/pokemon">See all Gwinnett Pokémon events</Link></p>}
                  </section>
                ) : null,
                image: ({ value }) =>
                  chartFigures[value.asset?._ref] ? <div id={figureMetadata[value._key] ? value._key : undefined}><StoryDataChart chart={chartFigures[value.asset._ref]} caption={value.caption} /></div> : value.imageUrl ? (
                    mallGuide ? <GuideImage image={value} sourceHref={mallSource("source-2")} parcelSource={mallSource("source-36")} solicitation={mallSource("source-6")} /> :
                    <figure>
                      <img src={value.imageUrl} alt={value.alt || ""} loading="lazy" decoding="async" />
                      {value.caption && <figcaption>{value.caption}</figcaption>}
                    </figure>
                  ) : null,
                pullQuote: ({ value }) => (
                  <blockquote>
                    {value.text}
                    {value.attribution && <cite> — {value.attribution}</cite>}
                  </blockquote>
                ),
                divider: () => <hr />,
                callout: ({ value }) => budgetGuide && value._key === "budget-comparison"
                  ? <BudgetFigures value={value} />
                  : mallGuide
                  ? <MallGuideFigure value={value} noteId={mallNoteIds.has("note-" + value._key) ? "note-" + value._key : undefined} />
                  : value._key === "recruit-school-counts" && recruitTables.length
                  ? <div id={value._key}><RecruitSchoolTotals tables={recruitTables} title={value.heading} /></div>
                  : recruitTables.some(table => table._key === value._key)
                  ? (value._key === recruitTables[0]._key ? <RecruitDirectory tables={recruitTables} transition={recruitTransition} /> : null)
                  : figureMetadata[value._key] ? <div id={value._key}><StoryCallout value={value} /></div> : <StoryCallout value={value} />,
                tldr: StorySummary,
                editorsNote: ({ value }) => (
                  <aside>
                    <h2>{value.title || "Editor’s note"}</h2>
                    <p>{value.body}</p>
                  </aside>
                ),
                correction: ({ value }) => (
                  <aside>
                    <h2>Correction</h2>
                    <p>{value.body}</p>
                  </aside>
                ),
              },
            }}
          />
          {notesStart >= 0 && <section aria-label="Sources and methodology" style={{borderTop:"1px solid #d5d3ce",marginTop:"2rem",paddingTop:"1rem",color:"#494945"}}>
            <h2 style={{fontSize:"1rem",lineHeight:1.4,margin:"0 0 0.5rem"}}>Sources and methodology</h2>
            <ol style={{listStyle:"decimal",fontSize:"0.875rem",lineHeight:1.55,paddingLeft:"1.4rem",margin:0}}>
              {articleBody.slice(notesStart + 1).map(block => <li key={block._key} style={{fontSize:"inherit",margin:"0.35rem 0"}}>
                <PortableText value={block} components={{block:{normal:({children}) => <>{children}</>},marks:{link:({value,children}) => <a style={{fontSize:"inherit",textDecoration:"underline"}} href={safeUrl(value?.href) || undefined}>{children}</a>}}}/>
              </li>)}
            </ol>
          </section>}
        </div>
      <p>{diningGuide ? <Link className="text-link" href="/directory">Browse the ATG business directory</Link> : <a className="text-link" href="https://www.facebook.com/groups/allthingsgwinnett">Discuss this story in the ATG Facebook group ↗</a>}</p>
      </article>
    </main>
  );
}
