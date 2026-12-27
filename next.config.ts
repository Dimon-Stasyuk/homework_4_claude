import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Agent instructions live in CLAUDE.md; keep `next dev` from adding AGENTS.md.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // When this dev cache fails, it logs the request URL, which contains the RAWG key.
    serverComponentsHmrCache: false,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Every width, format and quality of a cover counts against the monthly image
  // limit of the Vercel Hobby plan, so keep these lists short.
  images: {
    remotePatterns: [new URL("https://media.rawg.io/media/**")],
    imageSizes: [384],
    deviceSizes: [768, 1280],
    formats: ["image/webp"],
    qualities: [75],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
