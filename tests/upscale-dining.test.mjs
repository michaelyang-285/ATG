import { strict as assert } from "node:assert";
import test from "node:test";
import { diningPhotoSize, diningRows, diningSchema } from "../lib/upscale-dining.ts";

const base = "https://allthingsgwinnett.com";
const canonical = base + "/stories/fancy-restaurants-in-gwinnett";
const sample = [
  { _key: "takeaways", points: ["Café (Duluth): Dinner for two"] },
  { _key: "heading0", style: "h2", children: [{ text: "1. Café" }] },
  {
    _key: "rating0",
    children: [
      { _key: "diraddress", text: " 10 Main St, Suite 4, Duluth, GA 30096 (" },
      { _key: "a", text: "★ 4.8/5 on Google (1,230 reviews)" },
      { _key: "price", text: " $20–$50" },
      { _key: "cuisine", text: " French" },
    ],
  },
  {
    _key: "visit0",
    children: [{ text: "Reservations", marks: ["res"] }],
    markDefs: [{ _key: "res", href: "https://example.org/book" }],
  },
  {
    _key: "parksideextra",
    children: [{ text: "Parkside District", marks: ["park"] }],
    markDefs: [{ _key: "park", href: base + "/directory/parkside" }],
  },
];
test("table and structured data agree, with bonus and third-party reviews excluded from list markup", () => {
  const rows = diningRows(sample);
  assert.equal(rows[0].score, "4.8");
  assert.equal(rows[0].count, "1,230");
  const data = diningSchema(
    canonical,
    "Guide",
    rows,
    base + "/directory/parkside",
  );
  assert.equal(data.mainEntity.numberOfItems, 1);
  const { item } = data.mainEntity.itemListElement[0];
  assert.equal(item.address.streetAddress, "10 Main St, Suite 4");
  assert.equal(item.servesCuisine, "French");
  assert.equal(item.priceRange, "$20–$50");
  assert.equal(item.acceptsReservations, "https://example.org/book");
  assert.equal(item.url, canonical + "#heading0");
  assert(!("aggregateRating" in item));
  assert.equal(data.mentions.name, "Parkside District");
});
test("unmatched headings leave the plain summary without a fabricated list", () => {
  const data = diningSchema(canonical, "Guide", diningRows(sample.slice(0, 1)));
  assert(!data.mainEntity);
});

test("dining images reserve their natural ratio before a reader jumps down the guide", () => {
  for (const [width, height, ext] of [[1194, 672, "jpg"], [752, 752, "webp"], [1150, 1534, "jpg"]]) {
    assert.deepEqual(diningPhotoSize(`image-abc123-${width}x${height}-${ext}`), {
      width, height, style: {width: "100%", height: "auto"},
    });
  }
  assert.deepEqual(diningPhotoSize(), {});
  assert.deepEqual(diningPhotoSize("image-abc-0x1200-jpg"), {});
});

test("use a stable directory slug for the table and schema while keeping previous targets", () => {
  const guide = structuredClone(sample);
  guide.splice(3, 0, {
    _key: "profile",
    children: [{ text: "ATG directory", marks: ["atgprofile"] }],
    markDefs: [{ _key: "atgprofile", href: base + "/directory/cafe-duluth" }],
  });
  const rows = diningRows(guide);
  assert.equal(rows[0].id, "cafe-duluth");
  assert.equal(rows[0].legacyId, "heading0");
  assert.equal(rows[0].score, "4.8");
  assert.equal(diningSchema(canonical, "Guide", rows).mainEntity.itemListElement[0].url, canonical + "#cafe-duluth");
});
