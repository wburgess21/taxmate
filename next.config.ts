import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * The site is static and loads nothing from other origins (fonts are self-hosted by next/font,
 * Vercel Analytics posts to /_vercel on the same origin), so the policy can stay at 'self'.
 * Inline scripts are still needed for Next's hydration payload and the intro script in the layout.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Blog images are served from Sanity's CDN.
  "img-src 'self' data: blob: https://cdn.sanity.io",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Safari upgrades http://localhost requests to https under this directive, so the dev server's CSS and JS fail to load.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // /open links open the iOS app when it's installed (app/.well-known/apple-app-site-association); everyone else lands
  // on the matching page of the site.
  async redirects() {
    return [
      { source: "/open", destination: "/", permanent: false },
      { source: "/open/:path*", destination: "/:path*", permanent: false },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
