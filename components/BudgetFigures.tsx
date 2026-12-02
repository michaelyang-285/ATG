import { StoryCallout } from "./StoryCallout";
import type { ComponentProps } from "react";

type Table = ComponentProps<typeof StoryCallout>["value"];

function dollars(millions: number) {
  return millions >= 1000
    ? "$" + (millions / 1000).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " billion"
    : "$" + millions.toLocaleString("en-US") + " million";
}

const labels: Record<string, string> = {
  Operations: "Running county services",
  "Capital improvements": "Buildings, roads and other improvements",
};

export function BudgetFigures({ value }: { value: Table }) {
  const rows = Array.isArray(value.body) ? value.body.slice(1).map(row => {
    const [category, prior, next] = row.children.map(span => span.text).join("").split("\n");
    const amount = (cell: string) => Number(cell?.replace(/[$,]/g, ""));
    return { category, label: labels[category] || category, previous: amount(prior), proposed: amount(next) };
  }) : [];
  const total = rows.find(row => row.category.startsWith("Total"));
  const categories = rows.filter(row => row !== total);
  if (!total || total.proposed <= 0 || !categories.length || rows.some(row => !Number.isFinite(row.previous) || !Number.isFinite(row.proposed))) {
    return <StoryCallout value={value} />;
  }
  return <section id="budget-comparison" style={{maxWidth:"42rem",marginBlock:"1.5rem"}}>
    <figure style={{margin:0}}>
      <figcaption style={{fontWeight:700}}>How Gwinnett would spend {dollars(total.proposed)} in 2027</figcaption>
      {categories.map(row => {
        const change = row.proposed - row.previous;
        return <div key={row.category} style={{marginTop:"1rem"}}>
          <strong>{row.label}</strong>
          <div>{dollars(row.proposed)} proposed</div>
          <div aria-hidden="true" style={{height:8,marginBlock:5,background:"#e8eae8",borderRadius:6}}>
            <div style={{width:100 * row.proposed / total.proposed + "%",height:"100%",background:"#245f60",borderRadius:6}} />
          </div>
          <small>{change === 0 ? "Same as 2026" : dollars(Math.abs(change)) + (change > 0 ? " more" : " less") + " than in 2026"}</small>
        </div>;
      })}
    </figure>
    <p><strong>Overall change</strong> · {dollars(Math.abs(total.proposed-total.previous))} {total.proposed >= total.previous ? "more" : "less"} than the 2026 budget.</p>
    <details>
      <summary style={{cursor:"pointer",textDecoration:"underline"}}>Compare the two years side by side</summary>
      <table style={{width:"100%",fontSize:"0.95rem",textAlign:"left",marginTop:"0.75rem"}}>
        <thead><tr><th scope="col">Spending</th><th scope="col">2026 adopted</th><th scope="col">2027 proposed</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.category}>
          <th scope="row">{row === total ? "Total" : row.category}</th><td>{dollars(row.previous)}</td><td>{dollars(row.proposed)}</td>
        </tr>)}</tbody>
      </table>
    </details>
  </section>;
}
