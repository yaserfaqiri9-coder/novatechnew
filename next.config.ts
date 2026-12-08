import type { NextConfig } from "next";

const ONE_YEAR = 60 * 60 * 24 * 365;

// Same origin rule as lib/site-content.ts (next.config.ts cannot use the @/ alias).
const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://novatechsoft.com").replace(/\/$/, "");
const SITE_HOST = new URL(SITE_ORIGIN).hostname;

// 'unsafe-inline'/'unsafe-eval' on script-src are what Next's inline bootstrap
// and dev runtime need; the value of the policy here is that everything else
// (fetch targets, frames, fonts, objects) is pinned to this origin plus the
// OpenStreetMap embed used on the contact and Herat pages. Cloudflare Web
// Analytics injects its beacon script at the edge; it loads from
// static.cloudflareinsights.com and reports to cloudflareinsights.com.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src 'self' https://www.openstreetmap.org",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  // The sandbox preview is served through this forwarded origin, so the
  // client-side dev runtime can hydrate and receive HMR updates on iPad.
  allowedDevOrigins: ["3000-i2lo5jnrkrxjuzz9x8n3m-ca40af10.us4.manus.computer"],
  turbopack: {
    root: process.cwd(),
  },
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  images: {
    // Every asset is local now, so no remote host needs to be whitelisted.
    formats: ["image/avif", "image/webp"],
    // Every width here is written into the srcset of every responsive image,
    // and pages carry over a hundred of them (twice: HTML and RSC payload), so
    // the list stays short. Browsers pick the next size up, which costs a few
    // KB per image at most.
    deviceSizes: [640, 750, 828, 1080, 1280, 1600, 1920],
    imageSizes: [64, 128, 256, 384],
    minimumCacheTTL: ONE_YEAR,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // The app has no root layout (every page lives in a route group: (fa),
    // en, ps), so an unmatched URL cannot be composed from a layout and
    // falls back to Next's built-in English 404. global-not-found bypasses
    // the layout tree and returns the site's own Persian 404 document,
    // with a 404 status, for every URL that matches no route.
    globalNotFound: true,
  },
  // 301 is used explicitly instead of `permanent: true` (which emits 308).
  // Both are permanent to Google, but 301 is what every third-party SEO
  // crawler and legacy client understands without special-casing.
  async redirects() {
    return [
      // www.novatechsoft.com answered 200 with a full copy of every page (checked
      // 2026-11-30). The canonical tag already names the bare domain, but a 301
      // consolidates links and stops crawlers from fetching every page twice.
      // It only fires when the request reaches Next with the www Host header; a
      // Cloudflare redirect rule for the same host does the same job at the edge.
      ...(SITE_HOST.startsWith("www.")
        ? []
        : [
            {
              source: "/:path*",
              has: [{ type: "host" as const, value: `www\\.${SITE_HOST.replace(/\./g, "\\.")}` }],
              destination: `${SITE_ORIGIN}/:path*`,
              statusCode: 301 as const,
            },
          ]),
      {
        source: "/mashal",
        destination: "/oil-and-gas-software",
        statusCode: 301,
      },
      {
        source: "/database-design",
        destination: "/database-solutions",
        statusCode: 301,
      },
      // The software/database page used to live under a brand-registration URL
      // that never described its content. Permanent so the old links and any
      // accumulated ranking follow it.
      {
        source: "/brand-registration",
        destination: "/software-solutions",
        statusCode: 301,
      },
      // /database-solutions is now a real page of its own, so the historic
      // alias points at it instead of at the software page.
      {
        source: "/database-journey",
        destination: "/database-solutions",
        statusCode: 301,
      },
      // The portfolio moved from a nested path that described nothing to a
      // clean, linkable URL.
      {
        source: "/portfolios/site",
        destination: "/portfolio",
        statusCode: 301,
      },
      {
        source: "/portfolios",
        destination: "/portfolio",
        statusCode: 301,
      },
      // /logo-design now has a topically correct destination: the graphic
      // design service page.
      {
        source: "/logo-design",
        destination: "/graphic-design",
        statusCode: 301,
      },
      // Order requests are handled by the contact page; /order was linked from
      // an older hero and never had a page of its own.
      {
        source: "/order",
        destination: "/contact",
        statusCode: 301,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/en/:path*",
        headers: [{ key: "Content-Language", value: "en" }],
      },
      {
        // Lead submissions carry personal data and are never cacheable. Next
        // sends no Cache-Control on these responses at all, so a CDN rule that
        // caches by default could otherwise store one.
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        // Generated from the same data as the pages, so it changes with a
        // release. An hour at the edge is enough for an AI crawler that reads it
        // once a session, and short enough that it never describes an old site.
        source: "/llms.txt",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=3600" }],
      },
      {
        // Hashed filenames are not used here, but these assets are content-stable
        // and cheap to bust by renaming, so a long immutable TTL is safe.
        source: "/fonts/:path*",
        headers: [
          { key: "Cache-Control", value: `public, max-age=${ONE_YEAR}, immutable` },
        ],
      },
      {
        // Background films are replaced in place now and then, so they get a
        // week rather than a year; stale copies are served while refetching.
        source: "/media/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
        ],
      },
      {
        source: "/:all*(png|jpg|jpeg|webp|avif|gif|svg|ico)",
        headers: [
          { key: "Cache-Control", value: `public, max-age=${ONE_YEAR}, immutable` },
        ],
      },
      {
        // HTML pages only: the pattern matches paths that contain no dot, so
        // /images/*, /fonts/*, /_next/static/*, /robots.txt and /sitemap.xml
        // keep the asset rules above, and /api/ is excluded by name.
        //
        // Without this, Next marks a prerendered page
        // `Cache-Control: s-maxage=31536000`, and a CDN rule that respects the
        // origin header would hold that page for a year. Nginx already rewrites
        // that header to ten minutes on the server; stating it here means the
        // build cannot hand a CDN a year-long TTL even if the proxy is
        // replaced. `max-age=0` keeps browsers revalidating, so a release is
        // visible immediately through ETag.
        source: "/:path((?!api/)(?!.*\\..*).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          // HSTS: the site is HTTPS-only (http:// is already 301'd to https).
          // Two years, subdomains included — www redirects to the apex, so no
          // subdomain is ever served over plain HTTP. `preload` is deliberately
          // left off: adding the domain to the browser preload list is a
          // one-way decision that must be requested by the owner.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
      ...["/downloads", "/downloads/:path*"].map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      })),
    ];
  },
};

export default nextConfig;
