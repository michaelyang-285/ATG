/** @type {import('next').NextConfig} */
const directoryCardFiles = ["./public/directory-art/*.jpg", "./public/fonts/DMSans-{Bold,Medium}.ttf",
  "./public/brand/atg-avatar.png", "./public/fonts/be-vietnam-pro/*.ttf"];
const nextConfig = {
  experimental: {outputFileTracingIncludes: {
    "/directory/*/share-image": directoryCardFiles,
    "/directory/category/*/share-image": directoryCardFiles,
    "/api/directory/review": directoryCardFiles,
  }},
  async redirects() {
    return [{ source: "/directory/manage", destination: "/account", permanent: true },
      { source: "/stories/best-jamaican-restaurants-in-gwinnett-according-to-locals", destination: "/stories/19-best-jamaican-restaurants-in-gwinnett", permanent: true },
      { source: "/stories/gwinnett-schools-since-2004", destination: "/stories/were-gwinnett-county-public-schools-better-in-the-2000s", permanent: true }];
  },
  images: {
    deviceSizes: [384, 480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    remotePatterns: [
      { protocol: "https", hostname: "d8j0ntlcm91z4.cloudfront.net", pathname: "/user_3LFtWIQKsONlXC4o6vOFkRtrglA/**" },
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL ? [{
        protocol: 'https',
        hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname,
        pathname: '/storage/v1/object/public/directory-media/**',
      }] : []),
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
}

module.exports = require("botid/next/config").withBotId(nextConfig)
