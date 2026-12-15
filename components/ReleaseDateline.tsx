type Span = { _type: string; text?: string; marks?: string[] };

// Only enhance the release's opening "Place · Month D, YYYY" paragraph.
// Keep the supplied date independent of ATG's publication timestamp.
export function releaseDateline(block?: { _type: string; style?: string; children?: Span[] }) {
  if (block?._type !== "block" || block.style !== "normal" ||
      !block.children?.every(span => span._type === "span" && !span.marks?.length)) return null;
  const text = block.children.map(span => span.text).join("").trim();
  const match = /^([^·\n]+?)\s*·\s*([A-Za-z]+ \d{1,2}, \d{4})$/.exec(text);
  if (!match) return null;
  const [, place, date] = match;
  const parsed = new Date(date + " UTC");
  if (Number.isNaN(parsed.valueOf()) ||
      parsed.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" }) !== date) return null;

  return (
    <div className="release-dateline">
      <strong>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.75" />
        </svg>
        {place}
      </strong>
      <time dateTime={parsed.toISOString().slice(0, 10)}>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="5" width="18" height="16" rx="2.5" />
          <path d="M7.5 3v4m9-4v4M3 10.5h18" />
        </svg>
        {date}
      </time>
    </div>
  );
}
