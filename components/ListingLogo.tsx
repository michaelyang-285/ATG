"use client";
import { canResize } from "@/lib/directory/resizable-image";
import Image from "next/image";
import {useState} from "react";

const fallback = "/brand/atg-avatar.png";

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
