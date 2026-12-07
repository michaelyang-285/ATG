import type { Business } from "@/lib/publication";
import { createClient } from "@supabase/supabase-js";
// Public profile data can change as soon as an owner hides details or requests removal.
const fetchCurrentListing: typeof fetch = (input, init) => fetch(input, {...init, cache: "no-store"});
export function directoryClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: { fetch: fetchCurrentListing },
  });
}
export async function directoryPublic(filter?: {id: string} | {path: string}) {
  const client = directoryClient();
  if (!client && process.env.VERCEL_ENV === "preview") {
    const listing = {
  "x": "",
  "url": "https://summalaundry.com",
  "logo": "https://dmggunicmafhjarbgeoh.supabase.co/storage/v1/object/public/directory-media/a7d4d696-94e2-4501-a973-a18f502589a5/bfe5feeb-f10d-4168-8caf-d90421843a02.webp",
  "meta": "",
  "name": "Summa Laundry | Laundry Wash & Fold Pickup & Delivery",
  "social": "",
  "tiktok": "",
  "booking": "https://app.trycents.com/order/business/summalaundry",
  "gallery": [],
  "premium": true,
  "summary": "Imagine never spending your weekends doing laundry again.\n\nSumma Laundry is a locally owned laundry pickup and delivery service based in Grayson, GA, serving Gwinnett County and surrounding communities.\nWe pick up your laundry, professionally wash, dry and fold it, and deliver it right back to your door. From everyday clothing and bedding to towels and bulky items, we handle every load with exceptional care.\n\nOur services include:\n• Residential wash and fold\n• Weekly, biweekly and one-time service\n• Same-day and next-day options\n• Commercial laundry for salons, spas, gyms and businesses\n• Airbnb and vacation rental laundry\n• Workplace Laundry Day™ employee programs\n• Household concierge laundry for busy families and house managers\n\nEnjoy premium detergent, fragrance-free options, easy online scheduling, and convenient pickup and delivery within 10 miles. No contracts required.\n\nSumma Laundry. We return time.™\n\nSchedule your pickup at www.summalaundry.com",
  "threads": "",
  "youtube": "",
  "category": "Cleaning",
  "facebook": "https://www.facebook.com/share/1QhNDdPqMd/?mibextid=wwXIfr",
  "linkedin": "",
  "services": [
    "Mobile",
    "Pickup",
    "Delivery",
    "Remote / online"
  ],
  "instagram": "https://instagram.com/summalaundry",
  "pinterest": "",
  "categories": [
    "Other Services"
  ],
  "profileSlug": "summa-laundry-laundry-wash-fold-pickup-delivery",
  "publicPhone": "478-249-6200",
  "weeklyHours": [
    {
      "day": "Sunday",
      "open": true,
      "opens": "09:00",
      "closes": "13:00"
    },
    {
      "day": "Monday",
      "open": true,
      "opens": "08:00",
      "closes": "20:00"
    },
    {
      "day": "Tuesday",
      "open": true,
      "opens": "08:00",
      "closes": "20:00"
    },
    {
      "day": "Wednesday",
      "open": true,
      "opens": "08:00",
      "closes": "20:00"
    },
    {
      "day": "Thursday",
      "open": true,
      "opens": "08:00",
      "closes": "20:00"
    },
    {
      "day": "Friday",
      "open": true,
      "opens": "08:00",
      "closes": "20:00"
    },
    {
      "day": "Saturday",
      "open": true,
      "opens": "01:00",
      "closes": "16:00"
    }
  ],
  "neighborhood": "All of Gwinnett",
  "providerType": "organization",
  "_id": "ef0ff54a-cf9f-48fb-9243-676ae5fce7fb",
  "slug": "summa-laundry-laundry-wash-fold-pickup-delivery",
  "deal": {
    "title": "First laundry order for $35, pickup and delivery included",
    "description": "New customers can get up to 20 lb of laundry washed, folded and returned in two days.",
    "terms": "Book your first pickup using the link below and enter the promo code when you order.",
  "code": "ATG35",
  "link": "https://app.trycents.com/order/business/summalaundry",
    "noEnd": true
  }
};
    return !filter || ("id" in filter ? filter.id === listing._id : filter.path.split("/").filter(Boolean).pop() === listing.slug) ? [listing] : [];
  }
  if (!client) return [];
  const table = client.from(filter && "path" in filter ? "directory_profile_paths" : "directory_public");
  const rows = [];
  for (let start = 0; ; start += 500) {
    let q = table
      .select("id,listing")
      .order("id")
      .range(start, start + 499);
    if (filter) q = "id" in filter ? q.eq("id", filter.id) : q.eq("path", filter.path);
    const { data, error } = await q;
    if (error) throw error;
    rows.push(
      ...data.map((r) => ({ ...r.listing,
        ...(process.env.VERCEL_ENV === "preview" && r.id === "ef0ff54a-cf9f-48fb-9243-676ae5fce7fb" ? {deal: {
  "title": "First laundry order for $35, pickup and delivery included",
  "description": "New customers can get up to 20 lb of laundry washed, folded and returned in two days.",
  "terms": "Book your first pickup using the link below and enter the promo code when you order.",
  "code": "ATG35",
  "link": "https://app.trycents.com/order/business/summalaundry",
  "noEnd": true
}} : {}),
        _id: r.id, slug: r.listing.profileSlug })),
    );
    if (data.length < 500) return rows;
  }
}

export async function searchDirectory(terms: string, cities: string[] | null, category: string, service: string, editorial: Business[]): Promise<Business[]> {
  const db = directoryClient();
  if (!db) {
    // Environments without a member directory can still browse their published editorial listings.
    const words = terms.toLowerCase().replace(/\s+-\s*$/, "").split(/\s+/).filter(Boolean);
    const selectedCities = cities?.map(city => city.toLowerCase());
    return editorial.filter(b => {
      const areas = (b.neighborhood || "").toLowerCase().split(",").map(area => area.trim());
      const coversCity = !selectedCities || (selectedCities.length > 0 && areas.some(area =>
        selectedCities.includes(area) || ["all of gwinnett", "gwinnett county", "gwinnett"].includes(area)));
      const text = [b.name, b.summary, b.category, ...(b.categories || []), ...(b.services || []), b.neighborhood].join(" ").toLowerCase();
      return coversCity && (!category || b.category === category || b.categories?.includes(category))
        && (!service || b.services?.includes(service)) && words.every(word => text.includes(word));
    });
  }
  const businesses: Business[] = [];
  for (let start = 0; ; start += 500) {
    const {data, error} = await db.rpc("search_atg_directory", {
      terms, cities, category_filter: category, service_filter: service, editorial,
    }).range(start, start + 499);
    if (error) throw error;
    businesses.push(...data.map(({business}: {business: Business & {profileSlug?: string}}) =>
      business.profileSlug ? {...business, slug: business.profileSlug} : business
    ));
    if (data.length < 500) {
      const exact=terms.trim().toLowerCase();
      return businesses.sort((a,b)=> Number(b.name.toLowerCase()===exact)-Number(a.name.toLowerCase()===exact) || Number(!!b.premium)-Number(!!a.premium));
    }
  }
}
