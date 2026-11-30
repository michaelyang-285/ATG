import ListingLogo from "@/components/ListingLogo";
import Link from "next/link";
import type {Business} from "@/lib/publication";
import {branchName,publicAddress} from "@/lib/directory/branch";
import {grocery,groupsFor,groupUrl,landings} from "@/lib/directory/browse-groups";
import {categoryInventory} from "@/lib/directory/category-inventory";
import {serviceAreaCities} from "@/lib/directory/locations";
import type {Filters} from "./BrowsePage";
import {directoryCard} from "@/lib/directory/share";
import AtgVerified from "./AtgVerified";
import IndependentProBadge from "./IndependentProBadge";
import DirectoryMetrics from "./DirectoryMetrics";
import DirectoryFilterForm from "./DirectoryFilterForm";

function city(b:Business) {return publicAddress(b.address)?.city || b.neighborhood || "Across Gwinnett";}
function serviceCities(b:Pick<Business,"address"|"neighborhood">) {
  const areas = b.neighborhood || "";
  const base = publicAddress(b.address)?.city;
  return Array.from(new Set([...(base ? [base] : []), ...serviceAreaCities(areas)]));
}
function Listing({b,placement}:{b:Business;placement:string}) {
  const href = "/directory/"+encodeURIComponent(b.slug);
  const name = branchName(b);
  return <article className="dh-row" data-listing={b._id} data-placement={placement} data-category={b.category}>
    <Link data-profile className="dh-logo-link" href={href} aria-label={"View profile for "+name}><ListingLogo src={b.logo} size={64} loading={placement==="homepage_feature" ? "eager" : "lazy"} /></Link>
    <div><div style={{display:"flex",alignItems:"baseline",flexWrap:"wrap",gap:"0.15rem 0.6rem"}}><h3><Link data-profile href={href}>{name}</Link></h3>{b.premium && <AtgVerified/>}</div>
    {placement==="homepage_feature" ? <Link className="dh-kind" href={"/directory?category="+encodeURIComponent(b.category||"Community")}>{b.category||"Community"}</Link> :
      <span className="dh-kind">{b.category==="Food"?directoryCard(b).label:b.category}</span>}
    <p className="dh-location">{city(b)}</p>
    {b.summary && <p className="dh-summary">{b.summary}</p>}
    {b.providerType==="independent" && <IndependentProBadge/>}
    {b.premium && <Link data-profile className="button button-orange dh-profile-cta" href={href} aria-label={"View profile for "+name}>View profile</Link>}</div></article>;
}
export default async function DirectoryHub({businesses,filters,unsupported,canonicalCategory}:{canonicalCategory:boolean;businesses:Business[];filters:Filters;unsupported:string}) {
  const group = filters.group || "";
  const landing = Object.values(landings).find(item=>item.name===group);
  const path = landing ? groupUrl(group) : "/directory";
  const browsing = Boolean(group || filters.all || filters.q || filters.category || filters.provider || filters.service || filters.city);
  const rows = businesses.filter(b=>!group || groupsFor(b).has(group));
  const catalog = filters.q || filters.category || filters.provider || filters.service ? (await categoryInventory()).listings : businesses;
  const cities = Array.from(new Set(catalog.flatMap(serviceCities))).sort();
  const filtered = rows.filter(b=>!filters.city || serviceCities(b).includes(filters.city));
  const counts = new Map<string,number>();
  for(const b of catalog) for(const name of Array.from(groupsFor(b))) counts.set(name,(counts.get(name)||0)+1);
  const groups = Array.from(counts).sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]));
  const paid = businesses.filter(b=>b.premium).sort((a,b)=>a._id.localeCompare(b._id));
  const offset = paid.length ? Math.floor(Date.now()/3600000)%paid.length : 0;
  const featured = [...paid.slice(offset),...paid.slice(0,offset)].slice(0,2);
  const scope = group || filters.category || (filters.provider==="independent"?"Independent pros":filters.service);
  const clearParams = new URLSearchParams();
  for(const key of ["group","category","service","provider","all"] as const) {
    if(filters[key] && !(landing && key==="group")) clearParams.set(key,filters[key]);
  }
  const clearUrl = path + (clearParams.size ? "?"+clearParams : "");
  const title = scope || (filters.q ? "Directory search" : filters.all ? "All listings" : "Gwinnett directory");
  const sections = group===grocery && !filters.city ? Array.from(new Set(filtered.map(city))).sort().map(c=>({label:c,items:filtered.filter(b=>city(b)===c)})) : [{label:"",items:filtered}];
  return <main id="main" className="site-width page-content dh"><DirectoryMetrics view={JSON.stringify([filters,(browsing?filtered:featured).map(b=>b._id)])} group={scope}>
    {canonicalCategory && filtered.length>0 && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
      "@context":"https://schema.org","@type":"ItemList",name:title,
      itemListElement:sections.flatMap(section=>section.items).map((listing,index)=>({"@type":"ListItem",position:index+1,
        name:branchName(listing),url:"https://allthingsgwinnett.com/directory/"+encodeURIComponent(listing.slug)}))
    }).replace(/</g,"\\u003c")}}/>}
    {browsing && <nav aria-label="Breadcrumb"><Link href="/directory">Directory</Link> / {title}</nav>}
    <header><h1>{title}</h1><p>{landing?.description || (browsing ? "" : "Find businesses, independent pros and community organizations across Gwinnett County.")}</p></header>
    <DirectoryFilterForm key={JSON.stringify(filters)}>
      {(["category","provider","service","all"] as const).map(k=>filters[k] && <input key={k} type="hidden" name={k} value={filters[k]}/>)}
      <label className="dh-query">Search the directory<input type="search" name="q" defaultValue={filters.q} placeholder="Business, service or city" maxLength={100}/></label>
      <label>Category<select name="group" defaultValue={group}><option value="">All categories</option>
        {Array.from(new Set([...groups.map(([name])=>name),...(group?[group]:[])])).sort().map(name=><option key={name}>{name}</option>)}</select></label>
      <label>City<select name="city" defaultValue={filters.city||""}><option value="">All cities</option>
        {Array.from(new Set([...cities,...(filters.city?[filters.city]:[])])).sort().map(c=><option key={c}>{c}</option>)}</select></label>
      <button className="button button-orange">Search</button>
    </DirectoryFilterForm>
    {!browsing ? <>
      {featured.length>0 && <section className="dh-feature"><div className="dh-section-heading"><h2>ATG Verified businesses</h2></div><div className="dh-pair">{featured.map(b=><Listing key={b._id} b={b} placement="homepage_feature"/>)}</div></section>}
      <section id="directory-categories"><div className="dh-section-heading"><h2>Browse by category</h2><Link href="/directory?all=1">Browse all {businesses.length} businesses</Link></div>
        <div className="dh-index">{groups.map(([name,count])=><Link key={name} href={groupUrl(name)}><strong>{name}</strong><span>{count} {count===1?"listing":"listings"}</span></Link>)}</div></section>
    </> : <section><div className="dh-section-heading"><h2>{filtered.length} {filtered.length===1?"listing":"listings"}</h2>{(filters.q || filters.city) && <Link href={clearUrl}>Clear search</Link>}</div>
      {unsupported && <p>We couldn’t match {unsupported} to a Gwinnett city or ZIP.</p>}
      {!filtered.length && landing && !filters.q && !filters.city ? <p>There are no published listings in this category yet. <Link href="/directory/submit">Add your business or organization</Link>.</p> : !filtered.length && <div className="dh-empty"><p>No businesses match your search. Try a broader search or explore the directory.</p><Link className="button button-orange" href="/directory#directory-categories">Browse all categories</Link></div>}
      {sections.map(s=><div key={s.label}>{s.label && <h2 className="dh-city">{s.label}</h2>}{s.items.map(b=><Listing key={b._id} b={b} placement={filters.q?"search_results":scope?"category_results":"all_listings"}/>)}</div>)}</section>}
    <aside className="directory-owner-tools"><h2>List your business</h2><p>Start free, or get featured rotation on the directory homepage and priority in relevant categories for $12 a year.</p><div><Link href="/directory/submit">Free and paid listings</Link><Link href="/deals">Gwinnett Deals</Link><Link href="/account?mode=signin">Manage my listings</Link></div></aside>
  </DirectoryMetrics></main>;
}
