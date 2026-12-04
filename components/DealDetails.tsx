import type { DirectoryDeal } from "@/lib/directory/deal";
import { DirectionIcon } from "@/components/DirectionIcon";

function dateLabel(day: string) {
  if (!Number.isFinite(Date.parse(day))) return day;
  return new Intl.DateTimeFormat("en-US", {month:"short", day:"numeric", year:"numeric", timeZone:"UTC"}).format(new Date(day));
}

export default function DealDetails({deal}: {deal: DirectoryDeal}) {
  const destination = deal.destination?.trim();
  const href = !destination ? undefined : deal.channel === "call" ? "tel:" + destination.replace(/[^+0-9]/g,"")
    : deal.channel === "email" ? "mailto:" + destination : destination;
  const termsAreLink = deal.link && [deal.link,"Sign up at "+deal.link].includes(deal.terms.trim());
  const textPickup = !deal.link && !deal.channel && deal.terms.trim().match(
    /^(Text (?:[\w'-]+ )?a photo) (?:to|at) (\d{3}-\d{3}-\d{4})\b/i
  );
  return <>
    {!deal.noEnd && deal.end && <p className="offer-dates">{deal.start ? dateLabel(deal.start) + " to " : "Valid through "}{dateLabel(deal.end)}</p>}
    {deal.description && <p className="offer-description">{deal.description}</p>}
    {deal.terms.trim() && !termsAreLink && <p className="offer-terms"><strong>How to redeem</strong><br/>{deal.terms}</p>}
    {textPickup && <a className="button button-orange offer-cta" href={`sms:+1${textPickup[2].replace(/\D/g, "")}`}>{textPickup[1]}</a>}
    {deal.code && <p className="offer-code">Promo code <strong>{deal.code}</strong></p>}
    {deal.link && <p><a className="button button-orange offer-cta" href={deal.link} target="_blank" rel="noopener noreferrer">{termsAreLink && deal.terms.startsWith("Sign up") ? "Sign up for this deal" : "Get this deal"} <DirectionIcon external /></a></p>}
    {deal.channel && href && <a className="button button-orange" href={href} target={deal.channel === "social" ? "_blank" : undefined} rel="noopener noreferrer">
      {deal.channel === "call" ? "Call the business" : deal.channel === "email" ? "Email the business" : "Reach out on social media"}
    </a>}
  </>;
}
