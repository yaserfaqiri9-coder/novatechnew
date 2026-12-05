export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://novatechsoft.com";

type CompanyIdentity = {
  /** Short Dari brand, for compact labels and the `%s | نواتیک` title suffix. */
  brandName: string;
  /** Short English brand, for compact labels on English pages. */
  brandNameEn: string;
  /** Full Dari business name, exactly as used on the Google Business Profile. */
  nameFa: string;
  /** Full English business name, as on the office signage. */
  nameEn: string;
};

/**
 * The company's names, defined once. The business has no registration
 * certificate yet, so none of these is a legal name and no `legalName` is
 * published: structured data uses `name` and `alternateName` only.
 */
export const companyIdentity: CompanyIdentity = {
  brandName: "نواتیک",
  brandNameEn: "Novatech",
  nameFa: "شرکت خدمات تکنالوژی نواتیک",
  nameEn: "Novatech Technology Solutions",
};

/**
 * Company milestones, kept separate so the first activity is not mistaken for
 * the start of client projects, the team, or the current products.
 * Product launch years are intentionally omitted: the published project
 * records do not establish a verified year for either product's first release.
 */
export const companyHistory = {
  activityStarted: "۱۳۹۵",
  commercialProjectsStarted: "۱۴۰۱",
  productTeamFormed: "۱۴۰۲",
  operationalSystemsExpanded: "۱۴۰۴",
} as const;

/** Owner-confirmed delivery figure; this counts delivered systems/websites, not customers. */
export const companyMetrics = {
  deliveredSystemsAndWebsites: "۱۰۰",
  confirmedAt: "مهر ۱۴۰۵",
} as const;

/** Full business name for a page language: English on `en` pages, Dari elsewhere. */
export function companyNameFor(language: string) {
  return language.startsWith("en") ? companyIdentity.nameEn : companyIdentity.nameFa;
}

export const companyInfo = {
  ...companyIdentity,
  title: "شرکت نرم افزاری و تکنالوژی در هرات، افغانستان",
  shortDescription:
    "نواتیک شرکت نرم افزاری در هرات افغانستان است؛ نرم افزار اختصاصی، سیستم مدیریت کسب و کار، طراحی دیتابیس، ERP و طراحی سایت برای شرکت ها و سازمان های افغانستان.",
  longDescription:
    "نواتیک روی تحلیل فرایند، طراحی دیتابیس و ساخت نرم افزارهای مالی، اداری و عملیاتی کار می کند؛ از سیستم حسابداری و گدام تا داشبورد مدیریتی، لجستیک، فروش و حضور و غیاب. طراحی وب سایت هم بخشی از همین زیرساخت دیجیتال است.",
  primaryPhoneLabel: "0702008454",
  primaryPhoneHref: "+93702008454",
  secondaryPhoneLabel: "0793442006",
  secondaryPhoneHref: "+93793442006",
  email: "info@novatechsoft.com",
  websiteLabel: "novatechsoft.com",
  websiteUrl: "https://novatechsoft.com",
  instagramHandle: "@novatech_company",
  instagramUrl: "https://www.instagram.com/novatech_company",
  /**
   * Official profiles published as `sameAs`. Only the profile already linked
   * from the site is listed. Add a Facebook, LinkedIn, Google Business Profile
   * or directory URL here only after the owner confirms it is the company's own
   * account (see docs/phase3-seo-geo-report.md, owner checklist).
   */
  // Verified listings with the same company name and official-site link.
  // Google Maps remains in `hasMap`; inaccessible/unverified social profiles
  // are not promoted to identity links here.
  sameAs: [
    "https://www.instagram.com/novatech_company",
    "https://techbehemoths.com/company/novatech-technology-solutions",
    "https://hamkaar.com/en/company/novatech-technology-solutions",
  ] as string[],
  whatsappLabel: "0702008454",
  whatsappUrl: "https://wa.me/93702008454",
  address: "مجتمع تجارتی الماس شرق، طبقه ششم، هرات، افغانستان",
  addressStreet: "مجتمع تجارتی الماس شرق، طبقه ششم",
  addressCity: "هرات",
  addressRegion: "ولایت هرات",
  addressCountry: "AF",
  /** Coordinates of the marker already published on the contact-page map. */
  geoLatitude: 34.3523,
  geoLongitude: 62.1952,
  /** The company's own Google Business Profile listing on Google Maps (CID link). */
  googleMapsUrl: "https://maps.google.com/maps?cid=10026389927917793889",
  workHours: "۸:۳۰ صبح الی ۹ شب",
  workDays: "(شنبه تا پنج‌شنبه)",
  /** Machine-readable opening hours matching `workHours` / `workDays`. */
  openingHours: {
    days: [
      "Saturday",
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
    ],
    opens: "08:30",
    closes: "21:00",
  },
  founderQuote:
    "ما نرم افزار را فقط برای ثبت اعداد نمی سازیم؛ هدف ما این است که مدیران با داده های درست، تصمیم های دقیق تری بگیرند.",
};
