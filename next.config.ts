// Full replacement for next.config.ts

import type { NextConfig } from "next";

const REACT_APP = 'https://testgenius-portal.netlify.app';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },

  // Real redirects — the browser's address bar genuinely updates to show
  // the React app's URL, unlike rewrites (which disguise the URL and keep
  // showing the Next.js domain). permanent: false = a temporary (307)
  // redirect, correct here since this isn't "this URL moved forever",
  // just cross-app navigation.
  async redirects() {
    return [
      { source: '/admin', destination: `${REACT_APP}/admin`, permanent: false },
      { source: '/admin/:path*', destination: `${REACT_APP}/admin/:path*`, permanent: false },
      { source: '/enroller', destination: `${REACT_APP}/enroller`, permanent: false },
      { source: '/enroller/:path*', destination: `${REACT_APP}/enroller/:path*`, permanent: false },
      { source: '/dashboard', destination: `${REACT_APP}/dashboard`, permanent: false },
      { source: '/dashboard/:path*', destination: `${REACT_APP}/dashboard/:path*`, permanent: false },
      { source: '/login', destination: `${REACT_APP}/login`, permanent: false },
      { source: '/register', destination: `${REACT_APP}/register`, permanent: false },
      { source: '/quiz/:path*', destination: `${REACT_APP}/quiz/:path*`, permanent: false },
      { source: '/results/:path*', destination: `${REACT_APP}/results/:path*`, permanent: false },
      { source: '/auth/:path*', destination: `${REACT_APP}/auth/:path*`, permanent: false },
    ];
  },
};

export default nextConfig;