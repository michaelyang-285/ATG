import Link from "next/link";
import { PortableText } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import NewsletterSignup from "./NewsletterSignup";
import { GuideContents } from "./GuideContents";
import { safeUrl } from "@/lib/publication";
import { StoryCallout } from "./StoryCallout";
import "@/styles/mall-guide.css";

type Span = { _key?: string; text?: string; marks?: string[] };
type Block = { _key: string; _type?: string; style?: string; heading?: string; children?: Span[]; body?: Block[]; markDefs?: { _key: string; href?: string }[] };
type SourceGroup = { _type: "mallSourceGroup"; _key: string; heading: string; entries: PortableTextBlock[] };

export function guideText(row: Block) {
  return (row.children || []).map(span => span.text || "").join("");
}

export function GuideMenu({ blocks }: { blocks: Block[] }) {
  return <GuideContents headings={blocks.filter(block => block.style === "h2").map(block => ({
    id: block._key, text: guideText(block),
  }))} />;
}

// A source heading and its entries stay ordinary editable blocks in Studio.
export function groupGuideSources(blocks: PortableTextBlock[]) {
  const result: (PortableTextBlock | SourceGroup)[] = [];
  for (const block of blocks) {
    const previous = result[result.length - 1];
    if (block.style === "h3" && block._key?.startsWith("records-")) {
      result.push({ _type: "mallSourceGroup", _key: block._key, heading: block.children.map(span => span.text).join(""), entries: [] });
    } else if (previous && "entries" in previous && /^source-\d+$/.test(block._key || "")) {
      previous.entries.push(block);
    } else {
      result.push(block);
    }
  }
  return result;
}

export function GuideSourceGroup({ value }: { value: SourceGroup }) {
  return <details className="mall-source-group" id={value._key}>
    <summary>{value.heading}</summary>
    <ul className="mall-bibliography">{value.entries.map(entry =>
      <li key={entry._key} id={entry._key}>
        <PortableText value={entry} components={{
          block: { normal: ({ children }) => <>{children}</> },
          marks: { link: ({ value, children }) => {
            const href = safeUrl(value?.href);
            return href ? <a href={href}>{children}</a> : <>{children}</>;
          } },
        }} />
      </li>
    )}</ul>
  </details>;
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

export function GuideImageCaption({ caption, sourceHref, secondaryCredit, fullSizeHref, fullSizeLabel }: { caption?: string; sourceHref?: string; secondaryCredit?: { href: string; label: string }; fullSizeHref?: string; fullSizeLabel?: string }) {
  if (!caption) return null;
  const [description, credit] = caption.split(/\s+Source:\s+/, 2);
  const creditLabel = credit?.replace(/\.$/, "");
  const page = credit?.match(/PDF p\. (\d+)/i)?.[1];
  const source = safeUrl(sourceHref);
  const href = source && page ? source.split("#")[0] + "#page=" + page : source;
  return <figcaption className="mall-image-caption">
    {description}{fullSizeHref && <> <a className="mall-image-zoom" href={fullSizeHref}>{fullSizeLabel || "Open full-size timeline"}</a></>}
    {creditLabel && <> <span className="mall-credit">
      Source: {href ? <a href={href}>{creditLabel}</a> : creditLabel}
      {secondaryCredit && <> and <a href={secondaryCredit.href}>{secondaryCredit.label}</a></>}.
    </span></>}
  </figcaption>;
}

export function GuideImage({ image, sourceHref, parcelSource, solicitation }: { image: { _key: string; imageUrl: string; alt?: string; caption?: string }; sourceHref?: string; parcelSource?: string; solicitation?: string }) {
  const originalTimeline = image._key === "photo-original-timeline";
  const parcelMap = image._key === "photo-redevelopment-parcels";
  const solicitationHref = safeUrl(solicitation);
  const figure = <figure className="mall-image">
    <img src={image.imageUrl} alt={image.alt || ""} loading="lazy" decoding="async" />
    <GuideImageCaption
      caption={image.caption}
      sourceHref={parcelMap ? parcelSource : sourceHref}
      secondaryCredit={parcelMap && solicitationHref ? { href: solicitationHref, label: "CBRE parcel map (p. 6, registration required)" } : undefined}
      fullSizeHref={originalTimeline || parcelMap ? image.imageUrl : undefined}
      fullSizeLabel={parcelMap ? "Open full-size parcel map" : undefined}
    />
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
