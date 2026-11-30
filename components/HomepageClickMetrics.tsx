"use client";

import { useEffect } from "react";

export default function HomepageClickMetrics() {
  useEffect(() => {
    const root = document.querySelector("main.homepage");
    const track = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      const placement = link?.closest<HTMLElement>("[data-home-placement]")?.dataset.homePlacement;
      if (!link || !placement) return;
      const analytics = window as Window & { gtag?: (command: string, event: string, params: object) => void };
      analytics.gtag?.("event", "homepage_content_click", { placement, link_path: link.pathname + link.search });
    };
    root?.addEventListener("click", track);
    return () => root?.removeEventListener("click", track);
  }, []);
  return null;
}
