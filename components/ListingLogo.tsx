"use client";
import Image from "next/image";
import {useState} from "react";

const fallback = "/brand/atg-avatar.png";

// Only send approved public image URLs through the site's thumbnail optimizer.
function canResize(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && (url.hostname === "cdn.sanity.io" ||
      (url.origin === process.env.NEXT_PUBLIC_SUPABASE_URL && url.pathname.startsWith("/storage/v1/object/public/directory-media/")));
  } catch { return false; }
}

export default function ListingLogo({src, size, loading}: {
  src?: string | null; size: number; loading?: "lazy" | "eager";
}) {
  const [failedThumbnail, setFailedThumbnail] = useState<string>();
  const [failedSource, setFailedSource] = useState<string>();
  const source = src?.trim();
  const useFallback = !source || source === failedSource || source === fallback;
  const url = useFallback ? fallback : source;
  const props = {width:size,height:size,alt:"",loading,
    style:{objectFit:"contain" as const, ...(useFallback ? {filter:"grayscale(1)",opacity:.5} : {})}};
  if (url !== failedThumbnail && canResize(url)) {
    return <Image src={url} {...props} onError={() => setFailedThumbnail(url)}/>;
  }
  return <img src={url} {...props} onError={useFallback ? undefined : () => setFailedSource(source)}/>;
}
