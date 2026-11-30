import Link from "next/link";
import ListingLogo from "./ListingLogo";
import { publicAddress } from "@/lib/directory/branch";
import type { Business } from "@/lib/publication";

export default function HomeDirectory({ listings, today }: { listings: Business[]; today: string }) {
  const pool = listings.filter(b => b.slug && b.name);
  const offset = pool.length ? Math.floor(Date.parse(today) / 86400000) % pool.length : 0;
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];
  // Rotate businesses with their own logo first. New or smaller directories can
  // still fill the row using the shared ATG fallback.
  const ordered = [...rotated.filter(b => b.logo), ...rotated.filter(b => !b.logo)];
  const names = new Set<string>();
  const picks = ordered.filter(b => {
    const key = b.name.trim().toLowerCase();
    if (names.has(key)) return false;
    names.add(key);
    return true;
  }).slice(0, 3);
  return <section className="home-directory" aria-labelledby="home-directory-heading">
    <div className="home-section-heading">
      <h2 id="home-directory-heading">Explore the directory</h2>
      <Link className="text-link" href="/directory?all=1">Browse all businesses</Link>
    </div>
    {picks.length > 0 && <ul>{picks.map(b => <li key={b.slug}>
      <Link href={`/directory/${encodeURIComponent(b.slug)}`}>
        <ListingLogo src={b.logo} size={64} loading="lazy" />
        <span><strong>{b.name}</strong><small>{publicAddress(b.address)?.city || b.neighborhood || "Gwinnett County"}</small></span>
      </Link>
    </li>)}</ul>}
  </section>;
}
