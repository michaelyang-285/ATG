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
type GuideBlock = {
  _type: string;
  style?: string;
  children?: {text?: string; marks?: string[]}[];
  markDefs?: {_key: string; href?: string}[];
};

// A guide stop is a heading followed by a standalone, linked map address.
function guideContentLocations(blocks: GuideBlock[]) {
  return blocks.flatMap((block, index) => {
    const heading = blocks[index - 1];
    if (!heading || !["h2", "h3"].includes(heading.style || "") || block._type !== "block") return [];
    const spans = block.children || [];
    const map = block.markDefs?.find(mark =>
      /^https:\/\/(?:www\.)?google\.com\/maps\//i.test(mark.href || "") &&
      spans.length > 0 && spans.every(span => span.marks?.includes(mark._key))
    );
    const name = heading.children?.map(span => span.text).join("").trim();
    const address = spans.map(span => span.text).join("").trim();
    if (!map || !name || !address) return [];
    const lines = address.split("\n");
    const locality = lines.length === 2 && /^(.+),\s*([A-Z]{2})(?:\s+(\d{5}(?:-\d{4})?))?$/.exec(lines[1]);
    return [{
      "@type": "Place",
      name,
      hasMap: map.href,
      address: locality ? {
        "@type": "PostalAddress",
        streetAddress: lines[0],
        addressLocality: locality[1],
        addressRegion: locality[2],
        ...(locality[3] && {postalCode: locality[3]}),
      } : address,
    }];
  });
}

const mallSlug = "gwinnett-place-mall-redevelopment";
export const revalidate = 60;
const getStory = cache((slug: string) => {
  if (process.env.VERCEL_ENV === "preview" && slug === "christmas-lights-gwinnett-county") {
    return Promise.resolve<Story & {guideRestaurants?: GuideRestaurant[]}>(JSON.parse("{\"_id\":\"atg-christmas-lights-gwinnett-2026\",\"title\":\"Where to See Christmas Lights in Gwinnett County in 2026\",\"excerpt\":\"Start with a drive through Hidden Falls, walk the yard at Christmas on Amberwood, or pick a night for Lawrenceville Lights. Here are the addresses, dates and map.\",\"slug\":\"christmas-lights-gwinnett-county\",\"section\":\"things-to-do\",\"format\":\"guide\",\"mainImage\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-6ec249f11ce02922637e8f27ea5e57db38c76bec-2048x1542-jpg\"},\"alt\":\"Purple light trees and strings of lights along a residential street in Hidden Falls, Buford\",\"caption\":\"Hidden Falls in Buford, photographed in December 2026.\",\"credit\":\"All Things Gwinnett\"},\"location\":\"Gwinnett County, GA\",\"publishedAt\":\"2026-12-08T02:45:00Z\",\"estimatedReadingTime\":6,\"body\":[{\"_key\":\"quick\",\"_type\":\"tldr\",\"heading\":\"TLDR\",\"points\":[\"For a neighborhood drive, start with Hidden Falls in Buford.\",\"For a free scheduled drive-through, Lawrenceville Lights runs December 10–12 and 17–19.\",\"Christmas on Amberwood is a free walk-through. The Light Park at Gwinnett Field requires tickets.\"]},{\"_key\":\"b3\",\"_type\":\"block\",\"children\":[{\"_key\":\"s2\",\"_type\":\"span\",\"marks\":[],\"text\":\"Even the mailbox gets Christmas lights in Hidden Falls. A few doors down, a Grinch in a Santa suit stands almost as tall as the first-floor windows. What makes the Buford neighborhood worth a drive is the stretch between those houses: strands of white lights follow the bare branches around the bend, and the next yard comes into view before the last one disappears.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text1\",\"_type\":\"span\",\"marks\":[],\"text\":\"Tap any address below to open Google Maps. For a drive with several stops, David Monsour’s Santa’s GPS lets you pick the displays and puts them in driving order.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text2\",\"_type\":\"span\",\"marks\":[\"mk2\"],\"text\":\"Build a Christmas lights route with Santa’s GPS\"}],\"markDefs\":[{\"_key\":\"mk2\",\"_type\":\"link\",\"href\":\"https://lightsgwinnett.davidmonsour.com/\"}],\"style\":\"normal\"},{\"_key\":\"block3\",\"_type\":\"block\",\"children\":[{\"_key\":\"text3\",\"_type\":\"span\",\"marks\":[],\"text\":\"Neighborhood lights and decorated homes\"}],\"markDefs\":[],\"style\":\"h2\"},{\"_key\":\"block4\",\"_type\":\"block\",\"children\":[{\"_key\":\"text4\",\"_type\":\"span\",\"marks\":[],\"text\":\"Hidden Falls | Buford\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block5\",\"_type\":\"block\",\"children\":[{\"_key\":\"text5\",\"_type\":\"span\",\"marks\":[\"mk5\"],\"text\":\"Hidden Falls Drive & Camp Branch Road\\nBuford, GA 30519\"}],\"markDefs\":[{\"_key\":\"mk5\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=Hidden%20Falls%20Drive%20%26%20Camp%20Branch%20Road%2C%20Buford%2C%20GA%2030519\"}],\"style\":\"normal\"},{\"_key\":\"block6-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text6\",\"_type\":\"span\",\"marks\":[],\"text\":\"Drive through\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block6-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text6\",\"_type\":\"span\",\"marks\":[],\"text\":\"Best after dark\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block6-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text6\",\"_type\":\"span\",\"marks\":[],\"text\":\"Hours vary by home\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block7\",\"_type\":\"block\",\"children\":[{\"_key\":\"text7\",\"_type\":\"span\",\"marks\":[],\"text\":\"Enter from Camp Branch Road and follow Hidden Falls Drive. Look up for the lights strung along bare branches, then down for the little blue snowman beside a yard full of gold reindeer. Several neighboring homes were lit on our December visit. Keep driveways clear as you pass.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"i3\",\"_type\":\"image\",\"alt\":\"Santa and a mailbox wrapped in multicolored lights in Hidden Falls\",\"asset\":{\"_ref\":\"image-f2e2db55c40133e616e957bbb7ec5f4a50911dcd-2048x1542-jpg\",\"_type\":\"reference\"},\"caption\":\"Hidden Falls, Buford. The candy canes around this mailbox are easier to spot from the passenger seat.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/f2e2db55c40133e616e957bbb7ec5f4a50911dcd-2048x1542.jpg\"},{\"_key\":\"block8\",\"_type\":\"block\",\"children\":[{\"_key\":\"text8\",\"_type\":\"span\",\"marks\":[],\"text\":\"Christmas on Amberwood | Lawrenceville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block9\",\"_type\":\"block\",\"children\":[{\"_key\":\"text9\",\"_type\":\"span\",\"marks\":[\"mk9\"],\"text\":\"371 Amberwood Drive\\nLawrenceville, GA 30044\"}],\"markDefs\":[{\"_key\":\"mk9\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=371%20Amberwood%20Drive%2C%20Lawrenceville%2C%20GA%2030044\"}],\"style\":\"normal\"},{\"_key\":\"block10-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text10\",\"_type\":\"span\",\"marks\":[],\"text\":\"Free walk-through\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block10-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text10\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 1–January 1\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block10-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text10\",\"_type\":\"span\",\"marks\":[],\"text\":\"Santa on Fridays and Saturdays in December\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block11\",\"_type\":\"block\",\"children\":[{\"_key\":\"text11\",\"_type\":\"span\",\"marks\":[],\"text\":\"The hosts invite visitors into a yard filled with about 30,000 lights. Santa pictures are free, and the family collects donations for Daffy’s Pet Soup Kitchen. Published opening times differ by half an hour, so check the host’s update before heading over.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block12\",\"_type\":\"block\",\"children\":[{\"_key\":\"text12\",\"_type\":\"span\",\"marks\":[],\"text\":\"Oma and Opa’s Wonderland | Snellville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block13\",\"_type\":\"block\",\"children\":[{\"_key\":\"text13\",\"_type\":\"span\",\"marks\":[\"mk13\"],\"text\":\"1061 Kenmore Way\\nSnellville, GA 30078\"}],\"markDefs\":[{\"_key\":\"mk13\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=1061%20Kenmore%20Way%2C%20Snellville%2C%20GA%2030078\"}],\"style\":\"normal\"},{\"_key\":\"block14-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text14\",\"_type\":\"span\",\"marks\":[],\"text\":\"Residential display\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block14-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text14\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 1–31\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block14-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text14\",\"_type\":\"span\",\"marks\":[],\"text\":\"Nightly hours unconfirmed\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block15\",\"_type\":\"block\",\"children\":[{\"_key\":\"text15\",\"_type\":\"span\",\"marks\":[],\"text\":\"The family behind this Kensington subdivision display puts up 5,000 lights in memory of their grandparents. It’s a good stop to add if you’re already near Snellville.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block16\",\"_type\":\"block\",\"children\":[{\"_key\":\"text16\",\"_type\":\"span\",\"marks\":[\"mk16\"],\"text\":\"See the family’s display listing\"}],\"markDefs\":[{\"_key\":\"mk16\",\"_type\":\"link\",\"href\":\"https://www.bigredbulb.com/display/oma-and-opas-wonderland/\"}],\"style\":\"normal\"},{\"_key\":\"block17\",\"_type\":\"block\",\"children\":[{\"_key\":\"text17\",\"_type\":\"span\",\"marks\":[],\"text\":\"Duluth’s Christmas House | Duluth\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block18\",\"_type\":\"block\",\"children\":[{\"_key\":\"text18\",\"_type\":\"span\",\"marks\":[\"mk18\"],\"text\":\"2929 Mockingbird Circle\\nDuluth, GA\"}],\"markDefs\":[{\"_key\":\"mk18\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=2929%20Mockingbird%20Circle%2C%20Duluth%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block19-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text19\",\"_type\":\"span\",\"marks\":[],\"text\":\"View from the street\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block19-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text19\",\"_type\":\"span\",\"marks\":[],\"text\":\"Nightly hours unconfirmed\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block20\",\"_type\":\"block\",\"children\":[{\"_key\":\"text20\",\"_type\":\"span\",\"marks\":[],\"text\":\"The Hernandez family has decorated here since 2017. The house appears on this year’s map. Stay in the car unless the hosts post a current invitation to walk up.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"i4\",\"_type\":\"image\",\"alt\":\"A tall Grinch and two snowmen beside a blue-lit porch in Hidden Falls\",\"asset\":{\"_ref\":\"image-5fa8f31f65d45d258805ce907e40805846dfb839-2048x1542-jpg\",\"_type\":\"reference\"},\"caption\":\"Back in Hidden Falls, a Grinch in a Santa suit keeps watch beside the porch.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/5fa8f31f65d45d258805ce907e40805846dfb839-2048x1542.jpg\"},{\"_key\":\"block21\",\"_type\":\"block\",\"children\":[{\"_key\":\"text21\",\"_type\":\"span\",\"marks\":[],\"text\":\"Lucerne Lane | Lilburn\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block22\",\"_type\":\"block\",\"children\":[{\"_key\":\"text22\",\"_type\":\"span\",\"marks\":[\"mk22\"],\"text\":\"4551 Lucerne Lane SW\\nLilburn, GA 30047\"}],\"markDefs\":[{\"_key\":\"mk22\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=4551%20Lucerne%20Lane%20SW%2C%20Lilburn%2C%20GA%2030047\"}],\"style\":\"normal\"},{\"_key\":\"block23-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text23\",\"_type\":\"span\",\"marks\":[],\"text\":\"Community map submission\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block23-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text23\",\"_type\":\"span\",\"marks\":[],\"text\":\"Current hours unconfirmed\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block24\",\"_type\":\"block\",\"children\":[{\"_key\":\"text24\",\"_type\":\"span\",\"marks\":[],\"text\":\"Santa’s GPS includes this residential stop. We don’t have a dated sighting for this season, so save it for a drive that already takes you through Lilburn.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block71\",\"_type\":\"block\",\"children\":[{\"_key\":\"text71\",\"_type\":\"span\",\"marks\":[],\"text\":\"Chad Lane | Loganville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block72\",\"_type\":\"block\",\"children\":[{\"_key\":\"text72\",\"_type\":\"span\",\"marks\":[\"mk72\"],\"text\":\"217 Chad Lane\\nLoganville, GA\"}],\"markDefs\":[{\"_key\":\"mk72\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=217%20Chad%20Lane%2C%20Loganville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block73\",\"_type\":\"block\",\"children\":[{\"_key\":\"text73\",\"_type\":\"span\",\"marks\":[],\"text\":\"This is a single-home drive-by. We haven’t confirmed the lights are on this December or found hours from the host. If you’re heading to the Loganville Town Green, make the tree your first stop and treat Chad Lane as an optional detour.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block77\",\"_type\":\"block\",\"children\":[{\"_key\":\"text77\",\"_type\":\"span\",\"marks\":[],\"text\":\"A Whole Lot of Christmas | Stone Mountain area\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block78\",\"_type\":\"block\",\"children\":[{\"_key\":\"text78\",\"_type\":\"span\",\"marks\":[\"mk78\"],\"text\":\"1833 Smokerise Summit\\nStone Mountain, GA 30087\"}],\"markDefs\":[{\"_key\":\"mk78\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=1833%20Smokerise%20Summit%2C%20Stone%20Mountain%2C%20GA%2030087\"}],\"style\":\"normal\"},{\"_key\":\"block79\",\"_type\":\"block\",\"children\":[{\"_key\":\"text79\",\"_type\":\"span\",\"marks\":[],\"text\":\"Just beyond Gwinnett on the Stone Mountain side, this family display has had enough room for themed lanes, animated gingerbread scenes and a Disney section in past seasons. Current hours and walk-up access are unconfirmed. Check before making a special trip.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block80\",\"_type\":\"block\",\"children\":[{\"_key\":\"text80\",\"_type\":\"span\",\"marks\":[],\"text\":\"Grand Reunion | Hoschton\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block81\",\"_type\":\"block\",\"children\":[{\"_key\":\"text81\",\"_type\":\"span\",\"marks\":[\"mk81\"],\"text\":\"Reunion Way & Friendship Road\\nHoschton, GA 30548\"}],\"markDefs\":[{\"_key\":\"mk81\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=Reunion%20Way%20%26%20Friendship%20Road%2C%20Hoschton%2C%20GA%2030548\"}],\"style\":\"normal\"},{\"_key\":\"block82\",\"_type\":\"block\",\"children\":[{\"_key\":\"text82\",\"_type\":\"span\",\"marks\":[],\"text\":\"For a neighborhood drive north of Buford, use the Friendship Road entrance. The pin takes you to Reunion Way, where you can turn into the subdivision and look for decorated yards from the car. Participation varies by house, and we haven’t confirmed a 2026 viewing schedule.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block25\",\"_type\":\"block\",\"children\":[{\"_key\":\"text25\",\"_type\":\"span\",\"marks\":[],\"text\":\"Christmas light shows in Lawrenceville\"}],\"markDefs\":[],\"style\":\"h2\"},{\"_key\":\"block26\",\"_type\":\"block\",\"children\":[{\"_key\":\"text26\",\"_type\":\"span\",\"marks\":[],\"text\":\"Lawrenceville Lights | Church campground\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block27\",\"_type\":\"block\",\"children\":[{\"_key\":\"text27\",\"_type\":\"span\",\"marks\":[\"mk27\"],\"text\":\"700 Braselton Highway\\nLawrenceville, GA\"}],\"markDefs\":[{\"_key\":\"mk27\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=700%20Braselton%20Highway%2C%20Lawrenceville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block28-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text28\",\"_type\":\"span\",\"marks\":[],\"text\":\"Free drive-through\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block28-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text28\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 10–12 and 17–19\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block28-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text28\",\"_type\":\"span\",\"marks\":[],\"text\":\"6–8:30 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block29\",\"_type\":\"block\",\"children\":[{\"_key\":\"text29\",\"_type\":\"span\",\"marks\":[],\"text\":\"Everyone can stay buckled in for this one. The entrance is at the Lawrenceville First United Methodist Church campground. Searching for the church by name can send you to its downtown building.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block30\",\"_type\":\"block\",\"children\":[{\"_key\":\"text30\",\"_type\":\"span\",\"marks\":[\"mk30\"],\"text\":\"Save Lawrenceville Lights on the ATG calendar\"}],\"markDefs\":[{\"_key\":\"mk30\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/lawrenceville-lights-2026-12-10?date=2026-12-10\"}],\"style\":\"normal\"},{\"_key\":\"block31\",\"_type\":\"block\",\"children\":[{\"_key\":\"text31\",\"_type\":\"span\",\"marks\":[],\"text\":\"Story of Lights | Cornerstone Baptist Church\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block32\",\"_type\":\"block\",\"children\":[{\"_key\":\"text32\",\"_type\":\"span\",\"marks\":[\"mk32\"],\"text\":\"1400 Grayson Highway\\nLawrenceville, GA\"}],\"markDefs\":[{\"_key\":\"mk32\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=1400%20Grayson%20Highway%2C%20Lawrenceville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block33-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text33\",\"_type\":\"span\",\"marks\":[],\"text\":\"Free\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block33-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text33\",\"_type\":\"span\",\"marks\":[],\"text\":\"Drive-in December 11, 7–9 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block33-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text33\",\"_type\":\"span\",\"marks\":[],\"text\":\"Live event December 12, 6–8 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block34\",\"_type\":\"block\",\"children\":[{\"_key\":\"text34\",\"_type\":\"span\",\"marks\":[],\"text\":\"On Friday, a narrated Christmas story plays every 17 minutes, timed to 9,000 lights. Pick Saturday if the kids want to get out for the animals and s’mores.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"event0\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See all seven Story of Lights drive-in nights\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/story-of-lights-drive-in-2026\"}],\"style\":\"normal\"},{\"_key\":\"event1\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See the December 12 live show\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/story-of-lights-live-2026\"}],\"style\":\"normal\"},{\"_key\":\"block36\",\"_type\":\"block\",\"children\":[{\"_key\":\"text36\",\"_type\":\"span\",\"marks\":[],\"text\":\"The Light Park at Gwinnett Field | Lawrenceville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block37\",\"_type\":\"block\",\"children\":[{\"_key\":\"text37\",\"_type\":\"span\",\"marks\":[\"mk37\"],\"text\":\"2500 Buford Drive\\nLawrenceville, GA\"}],\"markDefs\":[{\"_key\":\"mk37\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=2500%20Buford%20Drive%2C%20Lawrenceville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block38-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text38\",\"_type\":\"span\",\"marks\":[],\"text\":\"Ticketed walk-through\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block38-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text38\",\"_type\":\"span\",\"marks\":[],\"text\":\"Through January 3\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block38-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text38\",\"_type\":\"span\",\"marks\":[],\"text\":\"Parking and admission for ages 2 and under are free\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block39\",\"_type\":\"block\",\"children\":[{\"_key\":\"text39\",\"_type\":\"span\",\"marks\":[],\"text\":\"Park at the ballpark and follow the accessible route on foot. Regular hours are 6–9 p.m. Sunday through Thursday and 6–10 p.m. Friday and Saturday. Closing moves to 11 p.m. December 18–27 and 31, and 10 p.m. December 28–30. Last entry is half an hour before closing.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block40\",\"_type\":\"block\",\"children\":[{\"_key\":\"text40\",\"_type\":\"span\",\"marks\":[\"mk40\"],\"text\":\"Check tickets for your date\"}],\"markDefs\":[{\"_key\":\"mk40\",\"_type\":\"link\",\"href\":\"https://www.thelightpark.com/location/walk-thru/lawrenceville\"}],\"style\":\"normal\"},{\"_key\":\"block41\",\"_type\":\"block\",\"children\":[{\"_key\":\"text41\",\"_type\":\"span\",\"marks\":[\"mk41\"],\"text\":\"Find The Light Park on the ATG calendar\"}],\"markDefs\":[{\"_key\":\"mk41\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/the-light-park-at-gwinnett-field-2026-12-08\"}],\"style\":\"normal\"},{\"_key\":\"block42\",\"_type\":\"block\",\"children\":[{\"_key\":\"text42\",\"_type\":\"span\",\"marks\":[],\"text\":\"Downtown lights and tree lightings\"}],\"markDefs\":[],\"style\":\"h2\"},{\"_key\":\"block43\",\"_type\":\"block\",\"children\":[{\"_key\":\"text43\",\"_type\":\"span\",\"marks\":[],\"text\":\"Thrasher Park | Norcross\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block44\",\"_type\":\"block\",\"children\":[{\"_key\":\"text44\",\"_type\":\"span\",\"marks\":[\"mk44\"],\"text\":\"Thrasher Park\\nNorcross, GA\"}],\"markDefs\":[{\"_key\":\"mk44\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=Thrasher%20Park%2C%20Norcross%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block45-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text45\",\"_type\":\"span\",\"marks\":[],\"text\":\"Park lights already on\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block45-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text45\",\"_type\":\"span\",\"marks\":[],\"text\":\"Tree lighting December 13 at 5:30 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block46\",\"_type\":\"block\",\"children\":[{\"_key\":\"text46\",\"_type\":\"span\",\"marks\":[],\"text\":\"Rain moved the tree lighting to Sunday. You can walk through the park to see the other lights before the ceremony.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"event3\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See the rescheduled Norcross tree lighting\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/norcross-holiday-celebration-2026\"}],\"style\":\"normal\"},{\"_key\":\"block48\",\"_type\":\"block\",\"children\":[{\"_key\":\"text48\",\"_type\":\"span\",\"marks\":[],\"text\":\"Downtown carriage rides | Norcross\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block49\",\"_type\":\"block\",\"children\":[{\"_key\":\"text49\",\"_type\":\"span\",\"marks\":[\"mk49\"],\"text\":\"45 South Peachtree Street\\nNorcross, GA\"}],\"markDefs\":[{\"_key\":\"mk49\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=45%20South%20Peachtree%20Street%2C%20Norcross%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block50-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text50\",\"_type\":\"span\",\"marks\":[],\"text\":\"Free rides\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block50-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text50\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 10, 11, 17 and 18\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block50-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text50\",\"_type\":\"span\",\"marks\":[],\"text\":\"6:30–8:30 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block51\",\"_type\":\"block\",\"children\":[{\"_key\":\"text51\",\"_type\":\"span\",\"marks\":[],\"text\":\"Head behind 45 South Café for pickup. The Thursday and Friday rides fall on different nights from the tree lighting.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"event2\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See the Norcross carriage ride dates\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/norcross-holiday-carriage-rides-2026\"}],\"style\":\"normal\"},{\"_key\":\"block53\",\"_type\":\"block\",\"children\":[{\"_key\":\"text53\",\"_type\":\"span\",\"marks\":[],\"text\":\"Holiday Glow | Peachtree Corners\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block54\",\"_type\":\"block\",\"children\":[{\"_key\":\"text54\",\"_type\":\"span\",\"marks\":[\"mk54\"],\"text\":\"5140 Town Center Boulevard\\nPeachtree Corners, GA\"}],\"markDefs\":[{\"_key\":\"mk54\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=5140%20Town%20Center%20Boulevard%2C%20Peachtree%20Corners%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block55-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text55\",\"_type\":\"span\",\"marks\":[],\"text\":\"Town Green\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block55-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text55\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 12\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block55-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text55\",\"_type\":\"span\",\"marks\":[],\"text\":\"5–8 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block56\",\"_type\":\"block\",\"children\":[{\"_key\":\"text56\",\"_type\":\"span\",\"marks\":[],\"text\":\"Choose the Town Green if you want to park once and see the lights on foot before dinner.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"event4\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See Holiday Glow times and details\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/peachtree-corners-holiday-glow-2026\"}],\"style\":\"normal\"},{\"_key\":\"block57\",\"_type\":\"block\",\"children\":[{\"_key\":\"text57\",\"_type\":\"span\",\"marks\":[],\"text\":\"Holiday Celebration | Sugar Hill\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block58\",\"_type\":\"block\",\"children\":[{\"_key\":\"text58\",\"_type\":\"span\",\"marks\":[\"mk58\"],\"text\":\"4985 West Broad Street\\nSugar Hill, GA\"}],\"markDefs\":[{\"_key\":\"mk58\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=4985%20West%20Broad%20Street%2C%20Sugar%20Hill%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block59-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text59\",\"_type\":\"span\",\"marks\":[],\"text\":\"The Landing\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block59-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text59\",\"_type\":\"span\",\"marks\":[],\"text\":\"December 12\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block59-2\",\"_type\":\"block\",\"children\":[{\"_key\":\"text59\",\"_type\":\"span\",\"marks\":[],\"text\":\"5–9 p.m.\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block60\",\"_type\":\"block\",\"children\":[{\"_key\":\"text60\",\"_type\":\"span\",\"marks\":[],\"text\":\"Start at The Landing for vendors, free cocoa and Santa photos, then walk toward The Bowl.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"event5\",\"_type\":\"block\",\"children\":[{\"_key\":\"label\",\"_type\":\"span\",\"marks\":[\"link\"],\"text\":\"See the Sugar Hill Holiday Celebration\"}],\"markDefs\":[{\"_key\":\"link\",\"_type\":\"link\",\"href\":\"https://allthingsgwinnett.com/events/sugar-hill-holiday-celebration-2026\"}],\"style\":\"normal\"},{\"_key\":\"block62\",\"_type\":\"block\",\"children\":[{\"_key\":\"text62\",\"_type\":\"span\",\"marks\":[],\"text\":\"Historic Courthouse tree | Lawrenceville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block63\",\"_type\":\"block\",\"children\":[{\"_key\":\"text63\",\"_type\":\"span\",\"marks\":[\"mk63\"],\"text\":\"185 West Crogan Street\\nLawrenceville, GA\"}],\"markDefs\":[{\"_key\":\"mk63\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=185%20West%20Crogan%20Street%2C%20Lawrenceville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block64-0\",\"_type\":\"block\",\"children\":[{\"_key\":\"text64\",\"_type\":\"span\",\"marks\":[],\"text\":\"Outdoor tree\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block64-1\",\"_type\":\"block\",\"children\":[{\"_key\":\"text64\",\"_type\":\"span\",\"marks\":[],\"text\":\"View from the square\"}],\"level\":1,\"listItem\":\"bullet\",\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block65\",\"_type\":\"block\",\"children\":[{\"_key\":\"text65\",\"_type\":\"span\",\"marks\":[],\"text\":\"If you’re already downtown for dinner, walk over to the courthouse for a look at the tree. It’s a short outing for kids who are about done for the night.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"i5\",\"_type\":\"image\",\"alt\":\"Blue cone-shaped trees and illuminated deer on a Hidden Falls lawn\",\"asset\":{\"_ref\":\"image-7fbbd6ed4c5dfe215c4ec82ffa21d5af21bbacd6-2048x1542-jpg\",\"_type\":\"reference\"},\"caption\":\"Hidden Falls, Buford. A blue snowman stands at the far right of the reindeer display.\",\"imageUrl\":\"https://cdn.sanity.io/images/xnm5c645/production/7fbbd6ed4c5dfe215c4ec82ffa21d5af21bbacd6-2048x1542.jpg\"},{\"_key\":\"block68\",\"_type\":\"block\",\"children\":[{\"_key\":\"text68\",\"_type\":\"span\",\"marks\":[],\"text\":\"Town Green Christmas tree | Loganville\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block69\",\"_type\":\"block\",\"children\":[{\"_key\":\"text69\",\"_type\":\"span\",\"marks\":[\"mk69\"],\"text\":\"235 Main Street\\nLoganville, GA\"}],\"markDefs\":[{\"_key\":\"mk69\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=235%20Main%20Street%2C%20Loganville%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block70\",\"_type\":\"block\",\"children\":[{\"_key\":\"text70\",\"_type\":\"span\",\"marks\":[],\"text\":\"Start at the Christmas tree on Main Street for a short walk around downtown Loganville. If you want to add a residential stop, Chad Lane is the other Loganville address in this guide.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block74\",\"_type\":\"block\",\"children\":[{\"_key\":\"text74\",\"_type\":\"span\",\"marks\":[],\"text\":\"Town Green | Monroe\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block75\",\"_type\":\"block\",\"children\":[{\"_key\":\"text75\",\"_type\":\"span\",\"marks\":[\"mk75\"],\"text\":\"306 South Madison Avenue\\nMonroe, GA\"}],\"markDefs\":[{\"_key\":\"mk75\",\"_type\":\"link\",\"href\":\"https://www.google.com/maps/search/?api=1&query=306%20South%20Madison%20Avenue%2C%20Monroe%2C%20GA\"}],\"style\":\"normal\"},{\"_key\":\"block76\",\"_type\":\"block\",\"children\":[{\"_key\":\"text76\",\"_type\":\"span\",\"marks\":[],\"text\":\"East of Gwinnett in Walton County, the lights continue from the Town Green into downtown Monroe. December 10 is a particularly good night to walk over: the city lists a Christmas concert on the green featuring Monroe Country Day School and the Monroe Area High School Jazz Band.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block83\",\"_type\":\"block\",\"children\":[{\"_key\":\"text83\",\"_type\":\"span\",\"marks\":[],\"text\":\"Frequently asked questions\"}],\"markDefs\":[],\"style\":\"h2\"},{\"_key\":\"block84\",\"_type\":\"block\",\"children\":[{\"_key\":\"text84\",\"_type\":\"span\",\"marks\":[],\"text\":\"Where can we drive through Christmas lights in Gwinnett?\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block85\",\"_type\":\"block\",\"children\":[{\"_key\":\"text85\",\"_type\":\"span\",\"marks\":[],\"text\":\"Start with Hidden Falls in Buford for a neighborhood drive. Lawrenceville Lights is a scheduled drive-through, and Cornerstone’s December 11 show is a drive-in where you can park and watch the story.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_type\":\"block\",\"_key\":\"lanier-question\",\"style\":\"h3\",\"markDefs\":[],\"children\":[{\"_type\":\"span\",\"_key\":\"q\",\"marks\":[],\"text\":\"Where are the Lake Lanier Christmas lights?\"}]},{\"_type\":\"block\",\"_key\":\"lanier-answer\",\"style\":\"normal\",\"markDefs\":[{\"_type\":\"link\",\"_key\":\"event\",\"href\":\"https://allthingsgwinnett.com/events/magical-nights-of-lights-at-lanier-islands-2026-11-21?date=2026-12-12\"}],\"children\":[{\"_type\":\"span\",\"_key\":\"a\",\"marks\":[],\"text\":\"If you remember seeing lights from the car at Lake Lanier, the show is \"},{\"_type\":\"span\",\"_key\":\"b\",\"marks\":[\"event\"],\"text\":\"Magical Nights of Lights at Lanier Islands\"},{\"_type\":\"span\",\"_key\":\"c\",\"marks\":[],\"text\":\". The resort charges by the vehicle and runs the drive nightly from 5 to 10 p.m. through January 3. The Light Park at Gwinnett Field in Lawrenceville is a separate, ticketed walk-through.\"}]},{\"_key\":\"block86\",\"_type\":\"block\",\"children\":[{\"_key\":\"text86\",\"_type\":\"span\",\"marks\":[],\"text\":\"Which Christmas light displays are free?\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block87\",\"_type\":\"block\",\"children\":[{\"_key\":\"text87\",\"_type\":\"span\",\"marks\":[],\"text\":\"Lawrenceville Lights, Christmas on Amberwood and Cornerstone’s Story of Lights are free. The Norcross carriage rides are free, too. At The Light Park, admission is priced per person, with children 2 and under admitted free.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block88\",\"_type\":\"block\",\"children\":[{\"_key\":\"text88\",\"_type\":\"span\",\"marks\":[],\"text\":\"How do I map several displays in one trip?\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block89\",\"_type\":\"block\",\"children\":[{\"_key\":\"text89\",\"_type\":\"span\",\"marks\":[],\"text\":\"Use the linked addresses for directions to a single stop. For several stops, select your favorites in Santa’s GPS, enter a starting point and choose whether to include the drive home.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block90\",\"_type\":\"block\",\"children\":[{\"_key\":\"text90\",\"_type\":\"span\",\"marks\":[],\"text\":\"Is Lights on Linstone running in Grayson this year?\"}],\"markDefs\":[],\"style\":\"h3\"},{\"_key\":\"block91\",\"_type\":\"block\",\"children\":[{\"_key\":\"text91\",\"_type\":\"span\",\"marks\":[],\"text\":\"The show is taking 2026 off. Some older guides still list hours and an FM station from a previous season. For a walk-through on this side of the county, try Christmas on Amberwood.\"}],\"markDefs\":[],\"style\":\"normal\"},{\"_key\":\"block92\",\"_type\":\"block\",\"children\":[{\"_key\":\"text92\",\"_type\":\"span\",\"marks\":[\"mk92\"],\"text\":\"Open Santa’s GPS route planner\"}],\"markDefs\":[{\"_key\":\"mk92\",\"_type\":\"link\",\"href\":\"https://lightsgwinnett.davidmonsour.com/\"}],\"style\":\"normal\"}],\"seo\":{\"title\":\"Christmas Lights in Gwinnett County: 18 Stops for 2026\",\"description\":\"Find Christmas lights in Gwinnett County with 18 mapped stops, including Hidden Falls, Christmas on Amberwood and The Light Park at Gwinnett Field. See dates and costs.\",\"ogTitle\":\"18 Places to See Christmas Lights Around Gwinnett This Year\",\"ogDescription\":\"Drive through Hidden Falls, walk the yard on Amberwood or catch a free light show. Tap any address for directions and pick a night to go.\",\"ogImage\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-52fd28405101a78387c3ca441197577385815aaf-1344x752-png\"},\"alt\":\"Gwinnett Christmas Lights 2026 guide over a photo of the decorated Hidden Falls neighborhood in Buford\"}},\"image\":{\"_type\":\"image\",\"asset\":{\"_type\":\"reference\",\"_ref\":\"image-6ec249f11ce02922637e8f27ea5e57db38c76bec-2048x1542-jpg\"},\"alt\":\"Purple light trees and strings of lights along a residential street in Hidden Falls, Buford\",\"caption\":\"Hidden Falls in Buford, photographed in December 2026.\",\"credit\":\"All Things Gwinnett\"},\"categories\":[]}"));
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
  const locations = story.format === "guide" ? guideContentLocations(body) : [];
  const structured = {
    ...(locations.length > 0 && {contentLocation: locations}),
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
