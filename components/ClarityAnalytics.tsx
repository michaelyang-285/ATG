"use client";

import Clarity from "@microsoft/clarity";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

const projectId = "zm03bve5f6";
const privateSections = new Set(["account", "admin", "assignments", "create-account", "forgot-password", "reset-password"]);

export default function ClarityAnalytics({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isPrivate = privateSections.has(pathname.split("/")[1]);

  useEffect(() => {
    const { hostname } = window.location;
    if (!isPrivate && (hostname === "allthingsgwinnett.com" || hostname === "www.allthingsgwinnett.com")) {
      Clarity.init(projectId);
    }
  }, [isPrivate]);

  // A session started on a public page can continue across a client-side navigation.
  return isPrivate ? <div data-clarity-mask="true">{children}</div> : <>{children}</>;
}
