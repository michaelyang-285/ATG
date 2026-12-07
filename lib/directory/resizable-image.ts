// Only send approved public image URLs through the site's thumbnail optimizer.
export function canResize(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && (url.hostname === "cdn.sanity.io" ||
      (url.hostname === "d8j0ntlcm91z4.cloudfront.net" && url.pathname.startsWith("/user_3LFtWIQKsONlXC4o6vOFkRtrglA/")) ||
      (url.origin === process.env.NEXT_PUBLIC_SUPABASE_URL && url.pathname.startsWith("/storage/v1/object/public/directory-media/")));
  } catch { return false; }
}

