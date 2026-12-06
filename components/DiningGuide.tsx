import { Fragment } from "react";
import type { PortableTextTypeComponentProps } from "@portabletext/react";
import { safeUrl } from "@/lib/publication";
import "@/styles/dining-guide.css";

export const diningGuideSlug = "19-best-jamaican-restaurants-in-gwinnett";

type Span = { text: string; marks?: string[] };
type Block = {
  _key: string;
  _type: string;
  style?: string;
  children?: Span[];
  markDefs?: { _key: string; href?: string }[];
  imageUrl?: string;
  alt?: string;
  caption?: string;
};
type Stop = { _key: string; _type: "diningStop"; heading: Block; content: Block[] };
type Action = { label: string; href: string };

function text(block: Block) {
  return block.children?.map(span => span.text).join("").trim() || "";
}

function isStopHeading(block: Block) {
  return block.style === "h2" && (block._key.startsWith("venue-") || block._key === "roti-side-heading");
}

export function diningBlocks(blocks: Block[]) {
  const output: (Block | Stop)[] = [];
  let stop: Stop | undefined;
  for (const block of blocks) {
    if (block.style === "h2") stop = undefined;
    if (isStopHeading(block)) {
      stop = { _type: "diningStop", _key: block._key, heading: block, content: [] };
      output.push(stop);
    } else if (stop) {
      stop.content.push(block);
    } else if (/^outside-\d+$/.test(block._key)) {
      output.push({ ...block, _type: "diningDetour" });
    } else {
      output.push(block);
    }
  }
  return output;
}

export function DiningMenu({blocks}: {blocks: Block[]}) {
  const stops = blocks.filter(block => isStopHeading(block) || block._key === "worth-the-drive");
  if (!stops.length) return null;
  return <details className="dining-menu">
    <summary>Jump to a restaurant</summary>
    <nav aria-label="Restaurant index"><ul>
      {stops.map(stop => <li key={stop._key}><a href={"#" + stop._key}>{text(stop)}</a></li>)}
    </ul></nav>
  </details>;
}

function spanLink(span: Span, block: Block) {
  const url = safeUrl(block.markDefs?.find(mark => span.marks?.includes(mark._key))?.href);
  if (!url) return null;
  const parsed = new URL(url);
  return parsed.origin === "https://allthingsgwinnett.com" ? parsed.pathname + parsed.search + parsed.hash : url;
}

function actions(block: Block): Action[] {
  return (block.children || []).flatMap(span => {
    const href = spanLink(span, block);
    return href ? [{ label: span.text.trim(), href }] : [];
  });
}

function linkLabel(link: Action, name: string) {
  return link.label + " · " + name;
}

function ActionRow({links, name}: {links: Action[]; name: string}) {
  if (!links.length) return null;
  const directory = links.find(link => link.href.startsWith("/directory/"));
  const menu = links.find(link => /menu/i.test(link.label));
  const order = links.find(link => /order/i.test(link.label));
  const website = links.find(link => /website/i.test(link.label));
  const primary = menu || directory || order || website || links[0];
  const secondary = [directory, order, website].find(link => link && link !== primary);
  const more = links.filter(link => link !== primary && link !== secondary);
  const anchor = (link: Action, className?: string) => <a key={link.href + link.label} href={link.href} className={className} aria-label={linkLabel(link, name)}>{link.label}</a>;
  return <div className="dining-actions" role="group" aria-label={name + " links"}>
    {anchor(primary, "dining-primary")}
    {secondary && anchor(secondary)}
    {more.length === 1 && anchor(more[0])}
    {more.length > 1 && <details className="dining-more">
      <summary>More links<span className="sr-only"> for {name}</span></summary>
      <div>{more.map(link => anchor(link))}</div>
    </details>}
  </div>;
}

function VisitLinks({links, name}: {links: Action[]; name: string}) {
  if (!links.length) return null;
  return <div className="dining-visit">
    {links.map(link => <a key={link.label + link.href} href={link.href} aria-label={linkLabel(link, name)}>{link.label}</a>)}
  </div>;
}

function DiningPhoto({block}: {block: Block}) {
  const source = safeUrl(block.imageUrl);
  if (!source) return null;
  const image = new URL(source);
  const cdn = image.hostname === "cdn.sanity.io";
  const originalWidth = Number(image.pathname.match(/-(\d+)x\d+\.\w+$/)?.[1]) || 960;
  const widths = [320, 480, 640].filter(width => width < originalWidth);
  widths.push(Math.min(960, originalWidth));
  function atWidth(width: number) {
    const url = new URL(image);
    url.searchParams.set("w", String(width));
    url.searchParams.set("fit", "max");
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  return <figure className="dining-photo">
    <img src={cdn ? atWidth(Math.min(originalWidth, 640)) : source}
      srcSet={cdn ? widths.map(width => atWidth(width) + " " + width + "w").join(", ") : undefined}
      sizes="(max-width: 600px) calc(100vw - 40px), 264px"
      width={640} height={480} loading="lazy" decoding="async" alt={block.alt || ""} />
    {block.caption && <figcaption>{block.caption}</figcaption>}
  </figure>;
}

function BranchLinks({label, name, visit, links}: {label: string; name: string; visit: Action[]; links: Action[]}) {
  const branchName = name + " · " + label;
  return <div className="dining-branch">
    <h3>{label}</h3>
    <VisitLinks links={visit} name={branchName} />
    <ActionRow links={links} name={branchName} />
  </div>;
}

export function DiningStop({value, renderNode}: PortableTextTypeComponentProps<Stop>) {
  const name = text(value.heading);
  const content = value.content;
  const photo = content.find(block => block._type === "image" && safeUrl(block.imageUrl));
  const info = content.filter(block => /^(rating-|address-)|^roti-side-rating$/.test(block._key));
  const actionRows = content.filter(block => /^links-|^roti-side-links$/.test(block._key));
  const branch = content.find(block => block._key === "kingston-other");
  const firstBranch = content.find(block => block._key === "kingston-first");
  const branchActions = branch ? actions(branch) : [];
  const branchVisits = branchActions.filter(link => link.href.includes("google.com/"));
  const branchLabel = branch?.children?.find(span => !span.marks?.length)?.text.replace(/[\s·]+$/, "");
  const handled = new Set([...info, ...actionRows, photo, branch, firstBranch]);
  const dish = info.flatMap(block => block.children || []).find(span => !span.marks?.length && /[^\s·]/.test(span.text))?.text.replace(/^[\s·]+/, "");
  return <section className="dining-stop" aria-labelledby={value._key}>
    <h2 id={value._key}>{name}</h2>
    {dish && <p className="dining-dish">{dish}</p>}
    <div className={photo ? "dining-overview has-photo" : "dining-overview"}>
      <div className="dining-copy">
        {content.filter(block => !handled.has(block)).map((block,index) =>
          <Fragment key={block._key}>{renderNode({node:block, index, isInline:false, renderNode})}</Fragment>)}
      </div>
      {photo && <DiningPhoto block={photo} />}
    </div>
    {firstBranch
      ? <BranchLinks label={text(firstBranch)} name={name} visit={info.flatMap(actions)} links={actionRows.flatMap(actions)} />
      : <><VisitLinks links={info.flatMap(actions)} name={name} /><ActionRow links={actionRows.flatMap(actions)} name={name} /></>}
    {branch && branchLabel && <BranchLinks label={branchLabel} name={name} visit={branchVisits}
      links={branchActions.filter(link => !branchVisits.includes(link))} />}
  </section>;
}

export function DiningDetour({value, renderNode}: PortableTextTypeComponentProps<Block>) {
  const firstLink = value.children?.findIndex(span => spanLink(span, value));
  const proseAfterLink = firstLink >= 0 && value.children.slice(firstLink).some(span => !spanLink(span, value) && /[^\s·]/.test(span.text));
  if (firstLink === undefined || firstLink < 0 || proseAfterLink) {
    return renderNode({node:{...value, _type:"block"}, index:0, isInline:false, renderNode});
  }
  const prose = {...value, _type:"block", children:value.children.slice(0,firstLink)};
  const name = value.children[0]?.text.trim().replace(/\.$/, "") || "Restaurant";
  const links = actions(value);
  const visit = links.filter(link => /google\.com\/(maps|local\/reviews)|maps\.app\.goo\.gl/.test(link.href));
  return <div className="dining-detour">
    {renderNode({node:prose, index:0, isInline:false, renderNode})}
    <VisitLinks links={visit} name={name} />
    <ActionRow links={links.filter(link => !visit.includes(link))} name={name} />
  </div>;
}
