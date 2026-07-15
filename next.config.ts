// Add this to your next.config.ts — required for next/image to load
// your Cloudinary-hosted blog covers and job logos. Without this, Image
// components will throw a runtime error for any external domain not
// explicitly listed here.

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;