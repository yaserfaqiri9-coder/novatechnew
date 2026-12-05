import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import launchStyles from "@/components/launches/Launches.module.css";
import PortfolioBoard from "@/components/portfolio/PortfolioBoard";
import PortfolioIntro from "@/components/portfolio/PortfolioIntro";
import styles from "@/components/portfolio/Portfolio.module.css";
import portfolioData from "@/lib/portfolio-data.json";
import { buildMetadata } from "@/lib/metadata";
import { caseStudies } from "@/lib/case-studies";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo";
import { companyInfo, siteUrl } from "@/lib/site-content";

const breadcrumbs = [
  { name: "صفحه اصلی", path: "/" },
  { name: "نمونه کارها", path: "/portfolio" },
];

export const metadata = buildMetadata({
  fullTitle: `نمونه کارها | سیستم ها و وب سایت های تحویل شده ${companyInfo.brandName}`,
  title: "نمونه کارها",
  description:
    "نمونه‌کارهای نواتیک: سیستم‌های لجستیک، نفت و گاز، فروش و مدیریت کسب‌وکار، و وب‌سایت‌های شرکتی و فروشگاهی مانند Telionix.",
  path: "/portfolio",
});

/** ItemList of the case studies, so the collection is understood as a set. */
const itemListSchema = {
  "@type": "ItemList",
  name: `نمونه کارهای ${companyInfo.brandName}`,
  itemListElement: caseStudies.map((study, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: study.title,
    url: `${siteUrl}/portfolio/${study.slug}`,
  })),
};

/**
 * Counted from the published portfolio itself, so the figures cannot drift.
 *
 * The labels are scoped to this page on purpose. /about publishes the
 * company-wide total of delivered systems (DELIVERED_PROJECTS, confirmed by the
 * owner), and this board is a selection of those projects, not the total. With
 * the old labels ("سیستم تحویل شده") a reader compared 9 here with "بیش از ۱۰۰"
 * on the about page and saw two different numbers for one claim. "حوزه کاری"
 * also read as the same measure as the about page's six software domains, while
 * it actually counted portfolio categories. Each number now says what it counts.
 */
const softwareCount = portfolioData.filter((item) => item.kind === "software").length;
const websiteCount = portfolioData.filter((item) => item.kind === "website").length;

const stats = [
  { value: `${softwareCount}`, label: "نرم‌افزار در نمونه‌کارها" },
  { value: `${websiteCount}`, label: "وب‌سایت در نمونه‌کارها" },
  { value: `${portfolioData.length}`, label: "مجموع نمونه‌کارها" },
];

export default function PortfolioPage() {
  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema({
            path: "/portfolio",
            name: `نمونه کارهای ${companyInfo.brandName}`,
            description: metadata.description as string,
          }),
          breadcrumbSchema(breadcrumbs),
          itemListSchema,
        )}
      />

      {/* Gradients shared by the side tabs and favourite tabs on this page. */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="portfolio-side-tab" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dddce5" />
          </linearGradient>
          <linearGradient id="portfolio-fav-tab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#dddce5" />
          </linearGradient>
        </defs>
      </svg>

      <div className={styles.page}>
        <PortfolioIntro stats={stats} />
        <div className={launchStyles.inner} style={{ padding: "0 24px 24px", textAlign: "center" }}>
          <Link href="/successful-launches" className={launchStyles.allLink}>پوسترهای راه‌اندازی موفق سیستم‌ها ←</Link>
        </div>
        <PortfolioBoard />
      </div>
    </>
  );
}
