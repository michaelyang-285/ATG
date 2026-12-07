"use client";

import Image from "next/image";
import { useState } from "react";
import { canResize } from "@/lib/directory/resizable-image";

export default function OfferPhoto({ src, sizes, className }: {
  src: string;
  sizes: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string>();
  const path = src.replace(/^https:\/\/allthingsgwinnett\.com(?=\/images\/)/, "");
  const props = { className, width: 600, height: 450, alt: "" };
  if (canResize(path) && failed !== path) {
    return <Image {...props} src={path} sizes={sizes} onError={() => setFailed(path)} />;
  }
  return <img {...props} src={src} loading="lazy" decoding="async" />;
}
