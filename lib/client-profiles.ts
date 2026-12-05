import type { ServiceKey } from "@/lib/services";
import { successfulLaunches } from "@/lib/successful-launches";
import { clientAppreciations } from "@/lib/client-appreciations";

export type ClientProfile = {
  slug: string; title: string; industry: string; summary: string;
  logo: string; logoWidth: number; logoHeight: number; image: string; color: string;
  services: ServiceKey[]; problem: string[]; solution: string[]; capabilities: string[];
  outcome: string[]; evidenceNote: string; websiteUrl?: string;
};

const profileAssets: Record<string, Pick<ClientProfile, "logo" | "logoWidth" | "logoHeight" | "image" | "color">> = {
  "belal-yousof-nazari": {
    logo: "/images/client/belal-yousof-nazari.webp", logoWidth: 227, logoHeight: 240,
    image: "/images/client/belal-yousof-nazari-profile.webp", color: "#075b96",
  },
  "ayub-ansar": {
    logo: "/images/client/ayub-ansar.webp", logoWidth: 240, logoHeight: 238,
    image: "/images/client/ayub-ansar-profile.webp", color: "#151e82",
  },
  "alshefa-eye-hospital": {
    logo: "/images/client/alshefa-eye-hospital.webp", logoWidth: 240, logoHeight: 239,
    image: "/images/client/alshefa-eye-hospital-profile.webp", color: "#123d80",
  },
};

const profileDetails: Record<string, Pick<ClientProfile, "services" | "capabilities">> = {
  "belal-yousof-nazari": {
    services: ["software-solutions", "database-solutions"],
    capabilities: ["مدیریت خرید", "مدیریت تولید", "مدیریت گدام", "مدیریت فروش"],
  },
  "ayub-ansar": {
    services: ["software-solutions"],
    capabilities: ["نرم‌افزار اختصاصی کشتارگاه"],
  },
  "alshefa-eye-hospital": {
    services: ["software-solutions", "database-solutions"],
    capabilities: ["مدیریت شفاخانه با نرم‌افزار اختصاصی"],
  },
  "wesal-travel": {
    services: ["software-solutions", "database-solutions"],
    capabilities: ["مدیریت اختصاصی", "دیتابیس اختصاصی"],
  },
  "arg-company": {
    services: ["software-solutions", "database-solutions"],
    capabilities: ["مدیریت اختصاصی", "دیتابیس اختصاصی"],
  },
  wassa: {
    services: ["software-solutions", "database-solutions"],
    capabilities: ["مدیریت اختصاصی", "دیتابیس اختصاصی"],
  },
};

const limitedDetail = "منبع موجود جزئیات این بخش را مشخص نکرده است.";
const evidenceNote = "این معرفی بر پایهٔ اطلاعات ثبت‌شده در پوستر راه‌اندازی تهیه شده است؛ منبع موجود نتیجهٔ کمّی یا جزئیات دیگری را ثبت نمی‌کند.";
const limitedResult = "منبع موجود نتیجهٔ پس از راه‌اندازی یا سنجهٔ کمّی را مشخص نکرده است.";

const clientSlugs = new Set([
  "alshefa-eye-hospital", "belal-yousof-nazari", "ayub-ansar", "wesal-travel",
  "arg-company", "wassa", "zaitoon-zamarrod", "qaderi-motorcycle", "mirwais-yaqoobi",
]);

export const clientProfiles: ClientProfile[] = successfulLaunches
  .filter((launch) => clientSlugs.has(launch.slug))
  .map((launch) => {
    const assets = profileAssets[launch.slug] ?? {
      logo: launch.posters[0].thumb,
      logoWidth: launch.posters[0].thumbWidth,
      logoHeight: launch.posters[0].thumbHeight,
      image: launch.posters[0].thumb,
      color: "#123d80",
    };
    const details = profileDetails[launch.slug] ?? {
      services: ["software-solutions" as const],
      capabilities: launch.slug === "qaderi-motorcycle" || launch.slug === "zaitoon-zamarrod" || launch.slug === "mirwais-yaqoobi"
        ? [launch.summary]
        : ["مدیریت اختصاصی", "دیتابیس اختصاصی"],
    };
    const appreciation = clientAppreciations.find((document) => document.projectUrl === `/portfolio/${launch.slug}`);

    return {
      slug: launch.slug,
      title: launch.client,
      industry: launch.sector,
      summary: launch.summary,
      ...assets,
      ...details,
      problem: [limitedDetail],
      solution: [launch.summary],
      outcome: [appreciation
        ? `${appreciation.issuerName} در لوح تقدیر خود می‌گوید: «${appreciation.exactQuote}»`
        : limitedResult],
      evidenceNote,
      ...(launch.slug === "wassa" ? { websiteUrl: "https://wassa.org.af/" } : {}),
    };
  });
