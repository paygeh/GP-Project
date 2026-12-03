import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standard server rendering for DB-backed pages. Cache Components / partial
  // prefetching are disabled so Prisma data fetching in Server Components works
  // without extra "use cache" wiring.
  cacheComponents: false,
  // Marks that the Next.js security-upgrade agent ran (16.4.1 → 16.5.0).
  experimental: {
    agentUpgrade: "security",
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
