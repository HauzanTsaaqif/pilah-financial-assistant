import type { NextConfig } from "next";

// One id per build: it names the service worker cache (see public/sw.js), so each deploy
// installs fresh and clears the previous cache.
const buildId = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) || Date.now().toString(36);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Lets a production build live next to a running `next dev` (they would otherwise both write
  // .next and corrupt each other): NEXT_DIST_DIR=.next-prod npx next build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  env: { NEXT_PUBLIC_BUILD_ID: buildId },
  generateBuildId: async () => buildId,
  images: {
    domains: ["lh3.googleusercontent.com"],
  },
  headers: async () => [
    {
      source: "/(.*)",
      headers: [
        {
          key: "X-Content-Type-Options",
          value: "nosniff",
        },
        {
          key: "X-Frame-Options",
          value: "DENY",
        },
        {
          key: "X-XSS-Protection",
          value: "1; mode=block",
        },
      ],
    },
    {
      // the worker must always be revalidated, or a new release would never reach installed apps
      source: "/sw.js",
      headers: [
        { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        { key: "Service-Worker-Allowed", value: "/" },
        { key: "Content-Type", value: "application/javascript; charset=utf-8" },
      ],
    },
  ],
};

export default nextConfig;
