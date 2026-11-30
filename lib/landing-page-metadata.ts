import type { Metadata } from "next";
import { publisher, siteUrl } from "./publisher";

type LandingPage = {
  path: string;
  title: string;
  description: string;
  socialTitle: string;
  socialDescription: string;
  image: string;
  imageAlt: string;
};

export function landingPageMetadata(page: LandingPage): Metadata {
  const url = siteUrl + page.path;
  const image = {
    url: siteUrl + page.image,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: page.imageAlt,
  };
  const social = {
    title: page.socialTitle,
    description: page.socialDescription,
    images: [image],
  };

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: { ...social, type: "website", siteName: publisher.name, locale: "en_US", url },
    twitter: { ...social, card: "summary_large_image" },
  };
}
