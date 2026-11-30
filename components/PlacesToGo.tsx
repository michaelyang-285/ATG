import Image from "next/image";
import { DirectionIcon } from "./DirectionIcon";

const outings = [
  {
    city: "Lawrenceville",
    name: "Tribble Mill Park",
    image: "/images/outings/tribble-mill-park.jpg", alt: "Julian W. Archer Sr. Bridge at Tribble Mill Park",
    credit: "Northwalker", file: "Julian_W_Archer_Sr_Bridge_at_Tribble_Mill_Park.jpg", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    description: "Bring a bike for the 3.4-mile paved trail or a fishing rod for the lake. The playground and picnic pavilions are at the Tribble Mill Parkway entrance.",
    action: "Park entrances and trails",
    href: "https://www.gwinnettcounty.com/government/departments/parks-recreation/parks/tribble-mill",
  },
  {
    city: "Duluth",
    name: "Southeastern Railway Museum",
    image: "/images/outings/southeastern-railway-museum.jpg", alt: "Rail cars and the museum buildings in Duluth",
    credit: "Clifflandis", file: "2023-05-14_Southeastern_Railway_Museum_external_view.jpg", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    description: "See full-size locomotives and passenger cars on Buford Highway. If a train ride is the draw for your kids, check the departure times before you go.",
    action: "Museum hours and train rides",
    href: "https://www.train-museum.org/",
  },
  {
    city: "Sugar Hill",
    name: "The Eagle Theatre",
    image: "/images/outings/eagle-theatre.jpg", alt: "The Eagle Theatre marquee in downtown Sugar Hill",
    credit: "John Phelan", file: "The_Eagle_Theatre,_Sugar_Hill_GA.jpg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    description: "Pick a concert or a play on West Broad Street, then walk to dinner in downtown Sugar Hill. The box office lists showtimes and tickets by performance.",
    action: "Shows and tickets",
    href: "https://www.eagleatsugarhill.com/events-tickets/",
  },
];

export default function PlacesToGo() {
  return <section id="places-to-go"><h2>Places to go in Gwinnett</h2>
    <ul className="sf-outings">{outings.map(p => <li key={p.href}>
      <Image src={p.image} alt={p.alt} width={600} height={400} sizes="(max-width:700px) 100vw, 260px" />
      <h3>{p.name}</h3><small>{p.city}</small><p>{p.description}</p>
      <a className="sf-action" href={p.href} target="_blank" rel="noopener noreferrer">{p.action} <DirectionIcon external /></a>
    </li>)}</ul>
    <details className="sf-photo-credits"><summary>Photo credits</summary>
      <ul>{outings.map(p => <li key={p.file}>{p.name} · <a href={"https://commons.wikimedia.org/wiki/File:" + p.file}>{p.credit}</a> · <a href={p.licenseUrl}>{p.license}</a></li>)}</ul>
      <p>Photos resized and cropped for display.</p>
    </details></section>;
}
