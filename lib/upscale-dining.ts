export const upscaleSlug = "fancy-restaurants-in-gwinnett";

type Block = {
  _key: string;
  style?: string;
  points?: string[];
  children?: { _key?: string; text?: string; marks?: string[] }[];
  markDefs?: { _key: string; href?: string }[];
};

// The comparison table and list markup must use identical entries in the same order.
export function diningRows(blocks: Block[]) {
  const points = blocks.find((b) => b._key === "takeaways")?.points || [];
  const rows = points.map((point) => {
    const [, name, city, why] = point.match(/^(.+?) \(([^)]+)\): (.+)$/) || [];
    const index = blocks.findIndex(
      (b) =>
        b.style === "h2" &&
        b.children
          ?.map((s) => s.text)
          .join("")
          .replace(/^\d+\. /, "") === name,
    );
    const legacyId = blocks[index]?._key;
    const rating = blocks.find(
      (b) => b._key === legacyId?.replace(/^heading/, "rating"),
    );
    const field = (key: string) =>
      rating?.children?.find((s) => s._key === key)?.text?.trim();
    const [, score, count] =
      field("a")?.match(/(\d\.\d)\/5 on Google \(([\d,]+) reviews\)/) || [];
    const address = field("diraddress")?.replace(/\s*\($/, "");
    const map = rating?.markDefs?.find((m) => m._key === "map")?.href;
    const links: { key: string; label: string; href: string }[] = [];
    for (
      let j = index + 1;
      j < blocks.length && blocks[j].style !== "h2";
      j++
    ) {
      const block = blocks[j];
      if (block._key === "parksideextra") break;
      for (const mark of block.markDefs || []) {
        if (!mark.href?.startsWith("https://")) continue;
        const label = block.children
          ?.find((s) => s.marks?.includes(mark._key))
          ?.text?.trim();
        if (label) links.push({ key: mark._key, label, href: mark.href });
      }
    }
    const profile = links.find((m) => m.key === "atgprofile")?.href;
    // The profile slug stays stable through display-name edits.
    const id = profile?.match(/\/directory\/([a-z0-9-]+)\/?$/)?.[1] || legacyId;
    const menu = links.find((m) =>
      /^(Menu|Sugarloaf menu|Dinner menu|Steaks and chops|Suwanee menu and reservations|Dacula menu and dinner reservations)$/i.test(
        m.label,
      ),
    )?.href;
    const reservations = links.find((m) =>
      /\breservations\b/i.test(m.label),
    )?.href;
    return {
      name,
      city,
      why,
      id,
      legacyId,
      score,
      count,
      address,
      map,
      profile,
      menu,
      reservations,
      price: field("price"),
      cuisine: field("cuisine"),
    };
  });
  return rows.every((r) => r.id && r.city && r.why) ? rows : [];
}

export function diningSchema(
  canonical: string,
  title: string,
  rows: ReturnType<typeof diningRows>,
  bonusUrl?: string,
) {
  const origin = new URL(canonical).origin;
  const list = {
    "@type": "ItemList",
    "@id": canonical + "#restaurant-index",
    name: title,
    itemListOrder: "https://schema.org/ItemListUnordered",
    numberOfItems: rows.length,
    itemListElement: rows.map((r, i) => {
      const url = canonical + "#" + r.id;
      const parts = r.address?.match(/^(.+), ([^,]+), ([A-Z]{2}) (\d{5})$/);
      // Google ratings are third-party data, not reviews collected by ATG.
      return {
        "@type": "ListItem",
        position: i + 1,
        url,
        name: r.name,
        item: {
          "@type": "Restaurant",
          "@id": r.profile ? r.profile + "#listing" : url,
          name: r.name,
          url: r.profile || url,
          servesCuisine: r.cuisine,
          priceRange: r.price,
          hasMap: r.map,
          hasMenu: r.menu,
          acceptsReservations: r.reservations,
          address: parts
            ? {
                "@type": "PostalAddress",
                streetAddress: parts[1],
                addressLocality: parts[2],
                addressRegion: parts[3],
                postalCode: parts[4],
                addressCountry: "US",
              }
            : r.address,
        },
      };
    }),
  };
  return {
    "@id": canonical + "#article",
    url: canonical,
    articleSection: "Food & drink",
    genre: "Restaurant guide",
    inLanguage: "en-US",
    isAccessibleForFree: true,
    ...(rows.length > 0 && { mainEntity: list }),
    ...(bonusUrl && {
      mentions: {
        "@type": "Restaurant",
        "@id": bonusUrl + "#listing",
        url: bonusUrl,
        name: "Parkside District",
      },
    }),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
      url: canonical,
      name: title,
      isPartOf: { "@id": origin + "/#website" },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: origin + "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Food & drink",
            item: origin + "/food-drink",
          },
          { "@type": "ListItem", position: 3, name: title, item: canonical },
        ],
      },
    },
  };
}

// Reserve the original photo's space before lazy loading so a jump to a later
// restaurant stays aligned as the earlier images arrive.
export function diningPhotoSize(ref?: string) {
  const match = ref?.match(/^image-[a-zA-Z0-9]+-([1-9]\d*)x([1-9]\d*)-[a-z0-9]+$/);
  if (!match) return {};
  return {width: Number(match[1]), height: Number(match[2]), style: {width: "100%", height: "auto"}};
}
