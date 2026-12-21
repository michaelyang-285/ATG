import "./RestaurantIndex.css";
import type { diningRows } from "@/lib/upscale-dining";

export function RestaurantIndex({
  rows,
  fallback,
}: {
  rows: ReturnType<typeof diningRows>;
  fallback: React.ReactNode;
}) {
  if (!rows.length) return <>{fallback}</>;
  return (
    <section
      id="restaurant-index"
      className="restaurant-index"
      aria-labelledby="index-heading"
    >
      <h2 id="index-heading">
        TL;DR <span>Where to eat at a glance</span>
      </h2>
      <table aria-describedby="ratings-note">
        <caption>
          {rows.length} restaurants in the Gwinnett area for date nights and
          special occasions
        </caption>
        <thead>
          <tr>
            <th scope="col">Restaurant</th>
            <th scope="col">Cuisine</th>
            <th scope="col">Per person</th>
            <th scope="col">Google rating</th>
            <th scope="col">Best for</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, city, score, why, count, price, cuisine }) => (
            <tr key={id}>
              <th scope="row">
                <a href={"#" + id}>{name}</a> <small>{city}</small>
              </th>
              <td>{cuisine}</td>
              <td>{price || "Check menu"}</td>
              <td>
                {score ? (
                  <>
                    <span aria-hidden="true">★ </span>
                    {score}/5{count && <small> {count} reviews</small>}
                  </>
                ) : (
                  "Unverified"
                )}
              </td>
              <td>{why}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p id="ratings-note">
        Select a restaurant for menus and booking details. Ratings, review
        counts and reported spending per person come from Google Maps, checked{" "}
        <time dateTime="2026-12-20">December 20, 2026</time>. Private dining
        prices may differ.
      </p>
    </section>
  );
}

export function DinerPost({
  href,
  title,
  children,
}: {
  href: string;
  title: string;
  children: React.ReactNode;
}) {
  const match =
    /^https:\/\/www\.instagram\.com\/(reel|p)\/([a-zA-Z0-9_-]+)\/$/.exec(href);
  if (!match) return <p>{children}</p>;
  return (
    <figure className="atg-diner-post">
      <iframe
        src={href + "embed/"}
        title={title.trim()}
        width="400"
        height={match[1] === "reel" ? 645 : 560}
        loading="lazy"
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <figcaption>{children}</figcaption>
    </figure>
  );
}
