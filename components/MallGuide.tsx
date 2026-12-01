import Link from "next/link";
import NewsletterSignup from "./NewsletterSignup";
import { GuideContents } from "./GuideContents";
import { safeUrl } from "@/lib/publication";
import { StoryCallout } from "./StoryCallout";
import "@/styles/mall-guide.css";

type Span = { _key?: string; text?: string; marks?: string[] };
type Block = { _key: string; _type?: string; style?: string; heading?: string; children?: Span[]; body?: Block[]; markDefs?: { _key: string; href?: string }[] };
type Reference = { href: string; text: string };

export function guideText(row: Block) {
  return (row.children || []).map(span => span.text || "").join("");
}

export function GuideMenu({ blocks }: { blocks: Block[] }) {
  return <GuideContents headings={blocks.filter(block => block.style === "h2").map(block => ({
    id: block._key, text: guideText(block),
  }))} />;
}

// Only detach a run of citations following a complete sentence. Links within prose keep their place.
export function formatGuideParagraph(block: Block) {
  if (/^source-\d+$/.test(block._key)) return { ...block, listItem: "number", level: 1 };
  const spans = block.children || [];
  const references: Reference[] = [];
  let start = spans.length;
  for (let i = spans.length - 1; i > 0; i -= 2) {
    const span = spans[i];
    const mark = block.markDefs?.find(def => span.marks?.includes(def._key));
    const href = mark?.href || "";
    if (!span.text || !(safeUrl(href) || /^\/(?![\/\\])/.test(href))) break;
    references.unshift({ href, text: span.text });
    start = i;
    if (spans[i - 1].text?.trim() !== "·") break;
  }
  if (!references.length || !/[.!?]\s*$/.test(spans[start - 1]?.text || "")) return block;
  return { ...block, children: [...spans.slice(0, start), { _type: "mallCitations", _key: "citations-" + block._key, references }] };
}

export function GuideCitations({ references }: { references: Reference[] }) {
  return <span className="mall-citations">
    {references.map(({ href, text }, i) => <span key={href + text}>
      {i > 0 && <span aria-hidden="true" className="mall-separator"> · </span>}
      <a href={href}>{text}</a>
    </span>)}
  </span>;
}

export function GuideLeadImage({ original, alt, caption }: { original: string; alt?: string; caption?: string }) {
  const resized = (width: number) => {
    const url = new URL(original);
    url.searchParams.set("w", String(width));
    url.searchParams.set("fit", "max");
    url.searchParams.set("auto", "format");
    return url.toString();
  };
  const dimensions = new URL(original).pathname.match(/-(\d+)x(\d+)\.[^.]+$/);
  return <figure className="mall-image">
    <a href={original}><img className="story-image" src={resized(800)}
      srcSet={[400, 640, 800, 1200, 1600].map(width => resized(width) + " " + width + "w").join(", ")}
      sizes="(max-width: 780px) 100vw, 760px" width={dimensions ? Number(dimensions[1]) : undefined}
      height={dimensions ? Number(dimensions[2]) : undefined} alt={alt || ""} decoding="async" /></a>
    <GuideImageCaption caption={caption} />
  </figure>;
}

export function GuideImageCaption({ caption, sourceHref, fullSizeHref, fullSizeLabel }: { caption?: string; sourceHref?: string; fullSizeHref?: string; fullSizeLabel?: string }) {
  if (!caption) return null;
  const [description, credit] = caption.split(/\s+Source:\s+/, 2);
  const page = credit?.match(/PDF p\. (\d+)/i)?.[1];
  const source = safeUrl(sourceHref);
  const href = source && page ? source.split("#")[0] + "#page=" + page : source;
  return <figcaption className="mall-image-caption">
    {description}{fullSizeHref && <> <a className="mall-image-zoom" href={fullSizeHref}>{fullSizeLabel || "Open full-size timeline"}</a></>}
    {credit && <span className="mall-credit">Source: {href ? <a href={href}>{credit}</a> : credit}</span>}
  </figcaption>;
}

export function GuideImage({ image, sourceHref }: { image: { _key: string; imageUrl: string; alt?: string; caption?: string }; sourceHref?: string }) {
  const originalTimeline = image._key === "photo-original-timeline";
  const parcelMap = image._key === "photo-redevelopment-parcels";
  const figure = <figure className="mall-image">
    <img src={image.imageUrl} alt={image.alt || ""} loading="lazy" decoding="async" />
    <GuideImageCaption caption={image.caption} sourceHref={parcelMap ? "https://www.gwinnettcounty.com/government/departments/information-technology-services/geographic-systems/gis-browser" : sourceHref} fullSizeHref={originalTimeline || parcelMap ? image.imageUrl : undefined} fullSizeLabel={parcelMap ? "Open full-size parcel map" : undefined} />
  </figure>;

  if (!originalTimeline) return figure;
  return <details className="mall-timeline-source">
    <summary>View the county’s original timeline graphic</summary>
    {figure}
  </details>;
}

function PhaseTimeline({ value, noteId }: { value: Block; noteId?: string }) {
  const table = <StoryCallout value={value as Parameters<typeof StoryCallout>[0]["value"]} />;
  const phases = value.body?.slice(1).map(row => {
    const [year, ...description] = guideText(row).split("\n");
    return { key: row._key, year: year.trim(), label: description.join(" ").trim().replace(/^\d+\.\s+/, "") };
  });
  if (!phases?.length || phases.some(phase => !phase.year || !phase.label)) return table;

  return <figure className="mall-phase-timeline" id={value._key} aria-describedby={noteId}>
    <figcaption>{value.heading}</figcaption>
    <ol role="list">
      {phases.map((phase, index) => <li key={phase.key}>
        <span className="mall-phase-number" aria-hidden="true">{index + 1}</span>
        <span className="mall-phase-year">{phase.year}</span>
        <span className="mall-phase-label">{phase.label}</span>
      </li>)}
    </ol>
    <details className="mall-timeline-table">
      <summary>View these dates as a table</summary>
      {table}
    </details>
  </figure>;
}

export function MallGuideFigure({ value, noteId }: { value: Block; noteId?: string }) {
  if (value._key === "phase-sequence") return <PhaseTimeline value={value} noteId={noteId} />;

  if (value._key === "newsletter-watch") return <aside className="mall-signup">
    <h2>{value.heading}</h2>
    {value.body?.map(row => <p key={row._key}>{guideText(row)}</p>)}
    <NewsletterSignup />
  </aside>;

  if (value._key === "newsletter-cta") return <aside className="mall-signup"><h2>{value.heading}</h2>
    {value.body?.map(row => <p key={row._key}>{guideText(row)}</p>)}<Link className="button button-orange" href="/newsletter#newsletter">Sign up for the newsletter</Link></aside>;

  if (!value._key.startsWith("chart-")) return <div className="mall-table" id={value._key} role="group" aria-label={value.heading} aria-describedby={noteId}>
    <StoryCallout value={value as Parameters<typeof StoryCallout>[0]["value"]} />
  </div>;

  const [header, ...rows] = (value.body ?? []).map(row => guideText(row).split("\n"));
  const amounts = rows.map(row => Number(row[1].replace(/[^0-9.]/g, "")));
  const max = Math.max(...amounts, 1);
  return <figure className="mall-chart" id={value._key} aria-describedby={noteId}>
    <figcaption>{value.heading}</figcaption>
    <p className="mall-unit">{header?.[1]}</p>
    <ul>{rows.map(([name, display], i) => <li key={name}>
      <div><span>{name}</span><b>{display}</b></div>
      <div className="mall-track" aria-hidden="true"><i style={{ width: (amounts[i] / max * 100) + "%" }} /></div>
    </li>)}</ul>
  </figure>;
}
