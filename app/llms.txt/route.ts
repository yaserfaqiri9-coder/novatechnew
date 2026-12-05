import { blogArticles } from "@/lib/blog-content";
import { caseStudies } from "@/lib/case-studies";
import { clientAppreciations, appreciationUrl } from "@/lib/client-appreciations";
import { mashalCanonicalPath, mashalEnglishPath, mashalIntentPages, mashalPashtoPath } from "@/lib/mashal";
import { successfulLaunches } from "@/lib/successful-launches";
import { services } from "@/lib/services";
import { companyHistory, companyInfo, companyMetrics, siteUrl } from "@/lib/site-content";

/**
 * A plain-text map of the site in the llms.txt format (https://llmstxt.org).
 *
 * It is a convenience for tools that look for it, not a ranking factor: no
 * search or answer engine documents that it reads this file, so nothing here is
 * relied on. Every line is generated from the same data the pages, the sitemap
 * and the JSON-LD read, and every URL is a canonical, indexable page, so the
 * file can never describe a page that does not exist or say something a page
 * does not.
 */
export const dynamic = "force-static";

const url = (path: string) => `${siteUrl}${path === "/" ? "" : path}`;
const line = (path: string, label: string, note?: string) =>
  `- [${label}](${url(path)})${note ? `: ${note}` : ""}`;

export function GET() {
  const products = services.filter((service) =>
    ["accounting-software", "oil-and-gas-software"].includes(service.key),
  );
  const otherServices = services.filter((service) => !products.includes(service));

  const body = [
    `# ${companyInfo.nameEn} (${companyInfo.nameFa})`,
    "",
    `> ${companyInfo.shortDescription}`,
    "",
    "",
    "## Key facts",
    `- Names: ${companyInfo.nameFa} / ${companyInfo.nameEn} / ${companyInfo.brandName} / ${companyInfo.brandNameEn}.`,
    "- What it is: a software and technology services company that builds accounting, ERP, custom software and database systems, and business websites.",
    `- Location: ${companyInfo.address} (city: ${companyInfo.addressCity}, region: ${companyInfo.addressRegion}, country: ${companyInfo.addressCountry}). The map pin identifies the approximate Almas Sharq complex location; floor-level coordinates have not been independently verified. Map: ${companyInfo.googleMapsUrl}.`,
    `- Phone: ${companyInfo.primaryPhoneLabel} and ${companyInfo.secondaryPhoneLabel}. Email: ${companyInfo.email}. WhatsApp: ${companyInfo.whatsappUrl}.`,
    `- Opening hours: ${companyInfo.workHours}, ${companyInfo.workDays}.`,
    `- History: activity began in ${companyHistory.activityStarted}; commercial client projects began in ${companyHistory.commercialProjectsStarted}; the product team formed in ${companyHistory.productTeamFormed}. No product launch year is stated here.`,
    `- Published delivery figure: over ${companyMetrics.deliveredSystemsAndWebsites} systems and websites, owner-confirmed in ${companyMetrics.confirmedAt}; this is not a customer count.`,
    "- Ready products: Nazer (accounting and financial management) and Mashal (oil and gas ERP).",
    "- Who it serves: companies and organisations in Herat and across Afghanistan, on site in Herat and online elsewhere.",
    "- Languages: the main company site is in Dari (fa-AF); Novatech's company and core service information is also available in English (en-AF). Mashal has English and Pashto product pages.",
    "- Pricing: every project is quoted after a needs assessment; there is no published price list, and a demo or consultation is free.",
    "- No awards, certifications, or aggregate ratings are claimed in the site's structured data.",
    "",
    "## Contact",
    line("/contact", "تماس با نواتیک", "فرم درخواست، شماره تلفن، ایمیل، واتس‌اپ و آدرس دفتر"),
    "",
    "## Products",
    ...products.map((service) => line(service.path, service.navLabel, service.teaser)),
    line(mashalEnglishPath, "Mashal Oil & Gas ERP (English)"),
    line(mashalPashtoPath, "مشعل؛ د تېلو او ګازو ERP (پښتو)"),
    line("/en", "Novatech Technology Solutions (English)", "Company, products and core services"),
    line("/en/software-development-afghanistan", "Custom software development in Afghanistan (English)"),
    line("/en/custom-database-development-afghanistan", "Custom database design in Afghanistan (English)"),
    line("/en/erp-accounting-software-afghanistan", "ERP and accounting software in Afghanistan (English)"),
    line("/en/website-design-afghanistan", "Website design and development in Afghanistan (English)"),
    line("/en/case-studies", "Novatech case studies (English)"),
    line(`${mashalCanonicalPath}/features`, "امکانات مشعل"),
    "",
    "## Services",
    ...otherServices.map((service) => line(service.path, service.navLabel, service.teaser)),
    "",
    "## Company",
    line("/", "صفحه اصلی"),
    line("/about", "درباره نواتیک", "تیم، محصولات، روش کار و اطلاعات تماس"),
    line("/herat", "نواتیک در هرات", "آدرس دفتر، ساعت کاری و روش کار حضوری"),
    line("/portfolio", "نمونه کارها"),
    "",
    "## Case studies",
    ...caseStudies.map((study) => line(`/portfolio/${study.slug}`, study.title, study.summary)),
    "",
    "## Successful launches",
    ...successfulLaunches.map((launch) => line(launch.projectHref ?? "/successful-launches", launch.client, launch.summary)),
    line("/successful-launches", "Launch announcements and project posters", "Promotional launch artwork describes the project; it is not independent customer verification."),
    "",
    "## Client documents",
    ...clientAppreciations.map((document) => line(appreciationUrl(document), document.issuerName, document.subject)),
    "",
    "## Mashal guides",
    ...mashalIntentPages.map((page) =>
      line(`${mashalCanonicalPath}/${page.slug}`, page.navLabel, page.description),
    ),
    "",
    "## Articles",
    ...blogArticles.map((article) => line(`/blog/${article.slug}`, article.title)),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
