import type { NextConfig } from "next";
import path from "node:path";

// Detect Vercel environment
const isVercel = process.env.VERCEL === "1";

// Local-only loader (DO NOT run on Vercel)
const LOADER = path.resolve(
  process.cwd(),
  "src/visual-edits/component-tagger-loader.js"
);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },

  // Keep builds unblocked (as you wanted)
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Enable Turbopack ONLY locally
  ...( !isVercel && {
    turbopack: {
      rules: {
        "./src/app/**/*.{jsx,tsx}": {
          loaders: [LOADER],
        },
        "./src/components/ui/**/*.{jsx,tsx}": {
          loaders: [LOADER],
        },
      },
    },
  }),
};

export default nextConfig;
