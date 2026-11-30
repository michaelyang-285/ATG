"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

export default function DirectoryFilterForm({children}: {children: ReactNode}) {
  const router = useRouter();
  return <form action="/directory" role="search" className="dh-form"
    onChange={e => { if (e.target instanceof HTMLSelectElement) e.currentTarget.requestSubmit(); }}
    onSubmit={e => {
      e.preventDefault();
      const params = new URLSearchParams();
      new FormData(e.currentTarget).forEach((value, key) => {
        if (typeof value === "string" && value.trim()) params.set(key, value.trim());
      });
      router.push(params.size ? "/directory?" + params : "/directory", {scroll:false});
    }}>
    {children}
  </form>;
}
