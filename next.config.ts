import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Lets phones and tablets on the same Wi-Fi use the dev server. Development only.
  allowedDevOrigins: ["192.168.100.21", "192.168.*.*", "10.*.*.*"],
  // pdf-parse ships pdf.js with its own worker; load it from node_modules rather than bundling it.
  serverExternalPackages: ["pdf-parse"],
  // System prompts are read from prompts/*.md at runtime; ship them with the server code.
  outputFileTracingIncludes: { "/**": ["./prompts/**/*.md"] },
  experimental: {
    // Job description uploads (4 MB max) plus multipart overhead. Vercel caps bodies at 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  // Landing-page photographs are served at 90 so faces stay sharp; everything else keeps the default.
  images: { qualities: [75, 90] },
  async redirects() {
    return [
      // A job opens on its pipeline. Only real ids match, so /jobs/new is left alone.
      {
        source: "/jobs/:jobId([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
        destination: "/jobs/:jobId/pipeline",
        permanent: false,
      },
    ];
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
