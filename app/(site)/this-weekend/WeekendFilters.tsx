"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cities } from "@/lib/gwinnett";

export default function WeekendFilters({
  city,
  free,
  family,
}: {
  city: string;
  free: boolean;
  family: boolean;
}) {
  const router = useRouter();
  function apply(form: HTMLFormElement) {
    const params = new URLSearchParams();
    new FormData(form).forEach((v, k) => {
      if (typeof v === "string" && v) params.set(k, v);
    });
    router.push("/this-weekend" + (params.size ? "?" + params : "") + "#weekend-agenda");
  }
  return (
    <form
      className="wk-filters"
      action="/this-weekend#weekend-agenda"
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      onChange={(e) => apply(e.currentTarget)}
    >
      <label className="wk-city">
        City
        <select name="city" defaultValue={city}>
          <option value="">All of Gwinnett</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div className="wk-flags">
        <label>
          <input type="checkbox" name="free" value="1" defaultChecked={free} /> Free
        </label>
        <label>
          <input type="checkbox" name="family" value="1" defaultChecked={family} /> Family-friendly
        </label>
      </div>
      <noscript>
        <button type="submit" className="button button-ink">
          Apply filters
        </button>
      </noscript>
      {(city || free || family) && (
        <Link className="text-link" href="/this-weekend#weekend-agenda">
          Clear filters
        </Link>
      )}
    </form>
  );
}
