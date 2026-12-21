type Block = {
  _key: string;
  style?: string;
  children?: { text?: string }[];
  markDefs?: { href?: string }[];
};

export function diningList(
  body: Block[],
  rows: { id: string; name: string }[],
  title: string,
  canonical: string,
) {
  const entries = body.flatMap((block, index) => {
    const row = rows.find((candidate) => candidate.id === block._key);
    if (!row) return [];
    const section: Block[] = [];
    for (const part of body.slice(index + 1)) {
      if (part.style === "h2") break;
      section.push(part);
    }
    const text = (part: Block) =>
      part.children?.map((span) => span.text).join("") || "";
    const addresses = section.flatMap(
      (part) =>
        part.children
          ?.map((span) => span.text?.match(/^Directions · (.+)$/)?.[1])
          .filter(Boolean) || [],
    );
    const phone = section
      .map(text)
      .join(" ")
      .match(/\b\d{3}-\d{3}-\d{4}\b/)?.[0];
    const links = section
      .flatMap((part) => part.markDefs?.map((mark) => mark.href) || [])
      .filter((link) =>
        link?.startsWith("https://allthingsgwinnett.com/directory/"),
      );
    const url = canonical + "#" + row.id;
    return [
      {
        "@type": "ListItem",
        name: row.name,
        url,
        item: {
          "@type":
            row.name === "Grayson Caribbean Market"
              ? "FoodEstablishment"
              : "Restaurant",
          name: row.name,
          url: links.length === 1 ? links[0] : url,
          ...(addresses.length && {
            address: addresses.length === 1 ? addresses[0] : addresses,
          }),
          ...(phone && { telephone: phone }),
        },
      },
    ];
  });
  return {
    "@type": "ItemList",
    name: title,
    numberOfItems: entries.length,
    itemListOrder: "https://schema.org/ItemListUnordered",
    itemListElement: entries.map((entry, i) => ({ ...entry, position: i + 1 })),
  };
}
