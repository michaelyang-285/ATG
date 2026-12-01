import Link from "next/link";
import type { ReactNode } from "react";
export const info: Record<string, { title: string; paragraphs: ReactNode[] }> = {
  about: {
    title: "About All Things Gwinnett",
    paragraphs: [
      "An independent guide to Gwinnett’s food, culture, and everyday life.",
      "We’re here to help residents find worthwhile places, understand local changes, and hear from one another. Black, Hispanic, and Asian residents belong at the center of that coverage alongside their neighbors.",
      "Expect specific opinions, practical guides, and local voices. We want to know what worked, what disappointed, and why.",
    ],
  },
  contact: {
    title: "Get in touch",
    paragraphs: [
      "Have a local story, a question, or a correction? Use our contact form.",
      "For corrections, include the article link and explain what needs to be checked.",
    ],
  },
  contribute: {
    title: "Bring your perspective",
    paragraphs: [
      "Live here? Know a story we should hear? We’re interested in local perspectives on food, culture, neighborhoods, and everyday life in Gwinnett.",
      "Send our editorial team a short introduction and your story idea. Tell us what you know firsthand, what you’d need to report, and any personal or business connection to the subject.",
      "Please ask permission before sharing someone else’s private group post or story. Contributor terms will be discussed before publication.",
    ],
  },
  "editorial-standards": {
    title: "Our editorial standards",
    paragraphs: [
      "We distinguish verified facts, resident experiences, allegations, and editorial judgments. Opinions should be attributable and supported by specifics.",
      "We identify reporting, opinion, owner-submitted directory details, and paid placements. A paid directory listing is not an editorial endorsement or a place in a best-of list.",
      "We give people a fair chance to answer significant criticism and correct material errors visibly. We credit contributors and seek permission before quoting private group posts.",
      "AI may help with drafting and organization; a named human verifies the work. We don’t invent visits, interviews, quotes, or identities, and generated imagery does not stand in for reporting photographs.",
      "We disclose relevant commercial relationships, including relationships with 285 Marketing. Client status should not determine editorial judgments.",
    ],
  },
  advertise: {
    title: "Reach people who live here",
    paragraphs: [
      "Interested in a clearly labeled sponsorship or advertising on All Things Gwinnett? Use the partnership form on our advertising page.",
      "Paid placements are separate from editorial coverage. A commercial relationship does not buy a favorable review or inclusion in a recommendation list.",
    ],
  },
  privacy: {
    title: "Privacy",
    paragraphs: [
      "You can read and search All Things Gwinnett without an account. When you search, we use the words you enter to find matching public content. Our hosting providers receive your IP address and browser details to deliver the site.",
      "If you sign up for the ATG newsletter, we share your email address with our email delivery provider so we can send you local stories, guides, and events. You can unsubscribe using the link at the bottom of any newsletter.",
      "If you create an account, we use your email address and the private contact details you provide to manage your submissions. We review directory listings before publishing them. Your public listing shows the contact details, service areas, links, and photos you choose to share. Event pages show the venue and event details organizers submit for publication.",
      "Stripe processes payments for optional directory upgrades.",
      <>
        We use Microsoft Clarity to see where readers click, how far they scroll, and where a page is hard to use. Clarity uses cookies and similar technologies to create heatmaps and session recordings. For details about how Microsoft uses this data, read the{" "}
        <a href="https://www.microsoft.com/en-us/privacy/privacystatement">Microsoft Privacy Statement</a>.
      </>,
      "Links to Facebook and other external websites take you to services with their own privacy practices.",
      "Use our contact form if you have a privacy question, need help with a charge, or want to correct or remove a listing.",
    ],
  },
  "directory-submit": {
    title: "List your independent business",
    paragraphs: [
      "The directory is for independent small businesses around Gwinnett, including food businesses, beauty professionals, and local services. Franchises and large businesses aren’t the focus.",
      "Basic listings are free. Owners can upgrade for $12 per year. A listing is not an editorial endorsement, and an exclusive group promotion is not required for a basic listing.",
      "Use the directory signup form to submit your listing.",
    ],
  },
};
export default function InfoPage({ kind }: { kind: string }) {
  const page = info[kind];
  return (
    <main id="main" className="site-width page-content">
      <article className="prose">
        <h1>{page.title}</h1>
        <div style={{ marginTop: 28 }}>
          {page.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <Link className="text-link" href="/contact">Contact the ATG team</Link>
        <p style={{ marginTop: 28 }}>
          <Link href="/">Back to All Things Gwinnett</Link>
        </p>
      </article>
    </main>
  );
}
