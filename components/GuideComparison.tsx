import "./GuideComparison.css";

type Block = {
  _key: string;
  _type: string;
  style?: string;
  children?: { text?: string }[];
  points?: string[];
};
type Row = { id: string; name: string; city: string; detail: string };

export function comparisonRows(body: Block[]): Row[] {
  const points = body.find(
    (b) => b._type === "tldr" && b._key === "localcompare",
  )?.points;
  if (!points?.length) return [];
  const targets = body
    .filter((b) => b.style === "h2" || b.style === "h3")
    .map((b) => ({
      id: b._key,
      label:
        b.children
          ?.map((c) => c.text)
          .join("")
          .replace(/^\d+\.\s*/, "") || "",
    }));
  const rows: Row[] = [];
  for (const point of points) {
    const parts = /^(.+) \(([^)]+)\): (.+)$/.exec(point);
    if (!parts) return [];
    const [, name, city, detail] = parts;
    const matches = targets.filter(
      (t) =>
        t.label === name ||
        t.label.startsWith(name + ",") ||
        t.label.startsWith(name + " "),
    );
    if (matches.length !== 1) return [];
    rows.push({ id: matches[0].id, name, city, detail });
  }
  return rows;
}

export function GuideComparison({
  heading,
  rows,
  lights,
}: {
  heading: string;
  rows: Row[];
  lights: boolean;
}) {
  return (
    <section className="guide-compare" aria-labelledby="compare-heading">
      <h2 id="compare-heading">
        TL;DR <span>{heading}</span>
      </h2>
      <table aria-labelledby="compare-heading">
        <thead>
          <tr>
            <th scope="col">{lights ? "Display" : "Restaurant"}</th>
            <th scope="col">{lights ? "When to go" : "What to order"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <a href={"#" + row.id}>{row.name}</a>
                <small>{row.city}</small>
              </th>
              <td>{row.detail}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
