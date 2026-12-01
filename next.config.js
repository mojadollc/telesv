/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Expose VAPID public key to client for push subscription
  env: {
    NEXT_PUBLIC_VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY ?? "",
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "telecntrx.payroo.xyz" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },

  async headers() {
    return [
      // Security headers on all routes
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options",           value: "DENY" },
          { key: "X-Content-Type-Options",     value: "nosniff" },
          { key: "Referrer-Policy",            value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",         value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-DNS-Prefetch-Control",     value: "on" },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",  // unsafe-eval required by Next.js dev; tighten in prod
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://res.cloudinary.com https://telecntrx.payroo.xyz",
              "connect-src 'self' https://api.openai.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
      // Service worker — must be served from root scope, no cache
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control",              value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed",     value: "/" },
          { key: "Content-Type",               value: "application/javascript; charset=utf-8" },
        ],
      },
      // Manifest
      {
        source: "/manifest.json",
        headers: [
          { key: "Cache-Control",              value: "public, max-age=86400" },
          { key: "Content-Type",               value: "application/manifest+json" },
        ],
      },
      // Digital Asset Links (TWA domain verification)
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Cache-Control",              value: "public, max-age=3600" },
          { key: "Content-Type",               value: "application/json" },
        ],
      },
      // Icons — immutable
      {
        source: "/icons/(.*)",
        headers: [{ key: "Cache-Control",      value: "public, max-age=31536000, immutable" }],
      },
      // Static Next.js assets — immutable
      {
        source: "/_next/static/(.*)",
        headers: [{ key: "Cache-Control",      value: "public, max-age=31536000, immutable" }],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "cookie", key: "next-auth.session-token" }],
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },

  typescript:  { ignoreBuildErrors: false },
  eslint:      { ignoreDuringBuilds: false },
};

module.exports = nextConfig;
