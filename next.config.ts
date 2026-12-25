import type { NextConfig } from 'next';

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Next.js upgrades are a maintainer decision, so keep its upgrade prompts out of AGENTS.md
    agentUpgrade: false,
  },
}

export default nextConfig;
