import { FaqAccordion } from "@/components/FaqAccordion";
import { PortableText, toPlainText } from "@portabletext/react";
import type { Story } from "@/lib/publication";
import { StoryByline } from "@/components/StoryByline";
import { storyAuthor, imageUrl, safeUrl } from "@/lib/publication";
import ChartControls from "./ChartControls";
import figures from "./figures.json";
import datasets from "./datasets.json";
import "./schools.css";

const layout: Record<string, {id?:string; figure?:string; markup?:string}> = figures;

export default function SchoolsFeature({story}: {story: Story}) {
  const blocks = story.body || [];
  const hero = imageUrl(story.image);
  const canonical = "https://allthingsgwinnett.com/stories/" + story.slug;
  const start = blocks.findIndex(b => layout[b._key]?.id === "faq");
  const next = blocks.findIndex((b, i) => i > start && b.style === "h2");
  const end = next < 0 ? blocks.length : next;
  const entries: { key: string; question: string; answers: typeof blocks }[] = [];
  if (start >= 0) {
    for (const block of blocks.slice(start + 1, end)) {
      if (block.style === "h3") entries.push({ key: block._key, question: toPlainText(block), answers: [] });
      else if (entries.length) entries[entries.length - 1].answers.push(block);
    }
  }
  const questions = entries.map(({question, answers}) => ({
    "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: toPlainText(answers) },
  }));
  const graph = {"@context":"https://schema.org","@graph":[
    {"@type":"Article","@id":canonical+"#article",headline:story.title,description:story.seo?.description || story.excerpt,
      author:storyAuthor(story.author),publisher:{"@type":"Organization",name:"All Things Gwinnett"},datePublished:story.publishedAt,dateModified:story.updatedAt,
      citation:blocks.filter(b=>layout[b._key]?.id?.startsWith("source-")).flatMap(b=>b.markDefs.map((m:{href:string})=>m.href)),hasPart:datasets.map(d=>({"@id":d["@id"]}))},
    ...datasets, {"@type":"FAQPage",mainEntity:questions}
  ]};
  const introIndex = blocks.findIndex(block => block._key === "gcps4");
  const summaryEnd = introIndex > 0 && toPlainText(blocks[0]).trim() === "TL;DR" ? introIndex : -1;
  function renderBlock(block: (typeof blocks)[number]) {
      if (block._key === "lead2026" && /^TL;DR:\s*/i.test(toPlainText(block))) {
        return <aside key={block._key} className="story-summary" aria-label="Article summary">
          <h2>TL;DR</h2>
          <ul style={{listStyle:"disc",paddingInlineStart:"1.3em",marginBlock:".75em 0"}}>
            {toPlainText(block).replace(/^TL;DR:\s*/i, "").split("\n").filter(Boolean).map((point, index) =>
              <li key={index} style={{marginBlockStart:index ? ".35em" : 0}}>{point}</li>
            )}
          </ul>
        </aside>;
      }
      const item=layout[block._key];
      const content=<PortableText value={[block]} components={{marks:{link:({value,children})=>{
        const href=safeUrl(value?.href);
        return href ? <a href={href} target={href.startsWith("https://allthingsgwinnett.com/")?undefined:"_blank"} rel="noopener">{children}</a> : <>{children}</>;
      }}}} />;
      if (block._key === "english2026") {
        const rows = toPlainText(block).split("\n").map(line => line.match(/^Grade (\d): (\d+)% GCPS, (\d+)% Georgia$/));
        if (rows.length !== 6 || rows.some(row => !row)) return <div key={block._key}>{content}</div>;
        const scores = rows.map(row => ({ grade: Number(row![1]), district: Number(row![2]), state: Number(row![3]) }));
        return <figure key={block._key} id="data-english">
          <figcaption>2025–26 English exam results</figcaption>
          <p>Share of students scoring proficient or higher, rounded to the nearest percent.</p>
          <div className="scroll"><table style={{width:"100%", fontVariantNumeric:"tabular-nums"}} aria-label="Gwinnett and Georgia English proficiency by grade">
            <thead><tr>{["Grade","Gwinnett","Georgia","Lead"].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{scores.map(({grade,district,state}) => <tr key={grade} style={grade === 7 ? {fontWeight:700,background:"#edf5ef"} : undefined}>
              <th scope="row">{grade}</th><td>{district}%</td><td>{state}%</td><td>+{district-state} pts</td>
            </tr>)}</tbody>
          </table></div>
          <div className="credit">Source: <a href="https://inspire.gadoe.org/collection/C00001/9036">Georgia Department of Education, spring 2026 end-of-grade results</a></div>
        </figure>;
      }
      if (item?.figure === "data-historical-graduation" && blocks.some(b => b._key === "english2026")) {
        const table = item.markup?.match(/<table>[\s\S]*?<\/table>/)?.[0];
        if (table) return <details key={block._key} id={item.figure}><summary>{toPlainText(block)}</summary><div className="scroll" dangerouslySetInnerHTML={{__html:table}} /></details>;
      }
      if(item?.figure) return <figure key={block._key} id={item.figure} className={item.figure==="household-map"?undefined:"ex"}><figcaption>{toPlainText(block)}</figcaption><div dangerouslySetInnerHTML={{__html:item.markup || ""}} /></figure>;
      return <div key={block._key} id={item?.id}>{content}{item?.markup && <nav aria-label="In this article" className="contents" dangerouslySetInnerHTML={{__html:item.markup}} />}</div>;
  }
  return <div className="gcps-feature">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replace(/</g,"\\u003c")}} />
    <header><a href="/local-life">Local Life</a><h1>{story.title}</h1><div className="meta">Education · <StoryByline story={story} /></div>
    {hero && <img className="hero" src={hero} alt={story.image?.alt || ""} />}</header>
    <main id="main"><article>
      {summaryEnd >= 0 && <aside className="story-summary" aria-label="Article summary">
        {blocks.slice(0, summaryEnd).map(renderBlock)}
      </aside>}
      {blocks.slice(Math.max(0, summaryEnd)).map((block, offset) => {
        const index = offset + Math.max(0, summaryEnd);
        if (entries.length && index === start) return <div key={block._key}>
          {renderBlock(block)}
          <FaqAccordion items={entries.map(({key, question, answers}) => ({key, question, answer: answers.map(renderBlock)}))} />
        </div>;
        if (entries.length && index > start && index < end) return null;
        return renderBlock(block);
      })}
    </article></main><ChartControls />
  </div>;
}
