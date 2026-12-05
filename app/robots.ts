import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-content";

/**
 * Nothing is blocked except the API route, which returns no indexable content.
 * CSS, JS and images stay crawlable on purpose: blocking them stops Google from
 * rendering the pages the way a visitor sees them.
 *
 * Every user agent is allowed by the `*` group: search engines, and the
 * assistants and answer engines that read these pages when someone asks about
 * software or ERP in Afghanistan. That open access is what lets a page be
 * quoted in an answer, not only listed in a result, so no crawler is named
 * here — a named group replaces the `*` group for that crawler and the same
 * access would then have to be maintained twice.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
