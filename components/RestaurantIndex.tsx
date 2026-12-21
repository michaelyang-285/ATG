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
      <h2 id="index-heading">Compare Restaurants</h2>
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

function dinerEmbed(href: string) {
  const ig = /^https:\/\/www\.instagram\.com\/(reel|p)\/[a-zA-Z0-9_-]+\/$/.exec(
    href,
  );
  if (ig) return { src: href + "embed/", height: ig[1] === "reel" ? 645 : 560 };
  const yt = /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(href);
  if (yt)
    return {
      src: "https://www.youtube-nocookie.com/embed/" + yt[1],
      height: 360,
      layout: "wide",
    };
  const fb =
    /^https:\/\/www\.facebook\.com\/(reel|[\w.]+\/videos)\/(\d+)\/$/.exec(href);
  if (fb) {
    const params = new URLSearchParams({
      href,
      show_text: "false",
      width: "400",
      autoplay: "false",
    });
    return {
      src: "https://www.facebook.com/plugins/video.php?" + params,
      height: 711,
      layout: "vertical",
    };
  }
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
  const embed = dinerEmbed(href);
  if (!embed) return <p>{children}</p>;
  return (
    <figure className="atg-diner-post" data-player={embed.layout}>
      <iframe
        src={embed.src}
        title={title.trim()}
        width={embed.layout === "wide" ? 640 : 400}
        height={embed.height}
        loading="lazy"
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <figcaption>{children}</figcaption>
    </figure>
  );
}
