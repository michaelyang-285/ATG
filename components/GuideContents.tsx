"use client";

import { useEffect, useRef } from "react";

export function GuideContents({ headings }: { headings: { id: string; text: string }[] }) {
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const wideScreen = window.matchMedia("(min-width: 641px)");
    const setInitialState = () => {
      if (details.current) details.current.open = wideScreen.matches;
    };
    setInitialState();
    wideScreen.addEventListener("change", setInitialState);
    return () => wideScreen.removeEventListener("change", setInitialState);
  }, []);

  return <nav className="mall-menu" aria-label="Guide contents">
    <details ref={details}>
      <summary>Jump to a section</summary>
      <ol>{headings.map(({ id, text }) => <li key={id}><a href={"#" + id}>{text}</a></li>)}</ol>
    </details>
  </nav>;
}
