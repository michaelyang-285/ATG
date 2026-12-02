import { StoryCallout } from "./StoryCallout";
import type { ComponentProps } from "react";

type Table = ComponentProps<typeof StoryCallout>["value"];

export function BudgetFigures({ value }: { value: Table }) {
  const rows = Array.isArray(value.body) ? value.body.slice(1, 3) : [];
  const series = rows.map(row => {
    const [label, previous, proposed] = row.children.map(span => span.text).join("").split("\n");
    const millions = (cell: string) => Number(cell?.replace(/[$,]/g, ""));
    return { label, current: millions(proposed), change: millions(proposed) - millions(previous) };
  });
  const total = series.reduce((sum, row) => sum + row.current, 0);
  const max = Math.max(...series.map(row => Math.abs(row.change)));
  return <section id="budget-comparison">
    {series.length === 2 && total > 0 && max > 0 && <>
      <figure><figcaption>How the proposed 2027 budget breaks down</figcaption>
        <div style={{display:"flex", height:22}} aria-hidden="true">{series.map((row,i) =>
          <span key={row.label} style={{flex:row.current,background:i ? "#b77619" : "#245f60"}} />)}</div>
        <p>{series.map(row => row.label + " " + Math.round(100 * row.current / total) + "%").join(" · ")}</p>
      </figure>
      <figure><figcaption>Change from the 2026 adopted budget</figcaption>
        {series.map(row => <div key={row.label}>
          <span>{row.label} · {row.change > 0 ? "+" : "−"}${Math.abs(row.change)} million</span>
          <div aria-hidden="true" style={{position:"relative",height:15,background:"linear-gradient(to right, transparent 49.8%, #777 50%, transparent 50.2%)"}}>
            <span style={{position:"absolute",height:12,width:Math.abs(row.change)/max*49+"%",[row.change<0?"right":"left"]:"50%",background:row.change<0?"#b77619":"#245f60"}} />
          </div></div>)}
      </figure>
    </>}
    <StoryCallout value={value} />
  </section>;
}
