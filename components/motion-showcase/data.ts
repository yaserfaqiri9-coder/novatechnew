/**
 * The posters shown in the cinematic showcase. Each card is one delivered
 * system, drawn from lib/case-studies.ts, so a system can never appear here
 * and nowhere else — the href is its case-study page. The artwork is a
 * home-page poster in /images/home-showcase/<slug>.webp (portrait, the shape
 * the card frame already uses), kept apart from the case-study images so the
 * portfolio pages are untouched. Renamed rather than overwritten when changed:
 * images are cached for a year.
 */
import { caseStudyBySlug } from "@/lib/case-studies";

const showcaseImage = (slug: string) => `/images/home-showcase/${slug}.webp`;

export type Poster = {
  key: string;
  href: string;
  /** Poster title. Short on purpose: a poster is not a service card. */
  title: string;
  /** One tiny line above the title. Never a sentence. */
  kicker: string;
  image: string;
  alt: string;
  /** Barely visible colour cast that keeps the ten posters from looking identical. */
  tint: string;
};

/**
 * Order alternates domains so two neighbouring posters never read as the same
 * subject while they cross the focal line.
 */
const artwork: {
  slug: string;
  title: string;
  kicker: string;
  tint: string;
  /** Poster that is not a case study: its own alt text and target. */
  standalone?: { alt: string; href: string };
}[] = [
  {
    slug: "logistics-management-system",
    title: "نرم افزار کارگو",
    kicker: "لجستیک",
    tint: "29 129 128",
  },
  {
    slug: "oil-and-gas-software",
    title: "نرم افزار نفت و گاز",
    kicker: "انرژی",
    tint: "24 112 104",
    standalone: {
      alt: "پوستر نرم افزار تخصصی نفت و گاز نواتیک برای مدیریت عملیات، ذخایر، توزیع و فروش",
      href: "/oil-and-gas-software",
    },
  },
  {
    slug: "restaurant-pos",
    title: "نرم افزار رستورانت",
    kicker: "فروش",
    tint: "56 120 150",
  },
  {
    slug: "warehouse-management-system",
    title: "مدیریت گدام",
    kicker: "گدام",
    tint: "42 116 132",
  },
  {
    slug: "fuel-station-management-system",
    title: "نرم افزار تانک تیل",
    kicker: "پمپ استیشن",
    tint: "16 96 90",
  },
  {
    slug: "supermarket-management-system",
    title: "نرم افزار سوپرمارکت",
    kicker: "پرچون فروشی",
    tint: "34 124 118",
  },
  {
    slug: "accounting-software",
    title: "نرم افزار حسابداری",
    kicker: "مالی",
    tint: "36 112 122",
    standalone: {
      alt: "پوستر نرم افزار تخصصی حسابداری نواتیک برای مدیریت مالی، فروش، مصارف و خزانه",
      href: "/accounting-software",
    },
  },
  {
    slug: "attendance-system",
    title: "حضور و غیاب",
    kicker: "اداری",
    tint: "38 122 126",
  },
  {
    slug: "travel-agency-system",
    title: "شرکت های سیاحتی",
    kicker: "سفر",
    tint: "60 108 142",
  },
  {
    slug: "tailoring-management-system",
    title: "کارگاه خیاطی",
    kicker: "تولید",
    tint: "70 118 128",
  },
];

export const posters: Poster[] = artwork.map((entry) => {
  if (entry.standalone) {
    return {
      key: entry.slug,
      href: entry.standalone.href,
      title: entry.title,
      kicker: entry.kicker,
      image: showcaseImage(entry.slug),
      alt: entry.standalone.alt,
      tint: entry.tint,
    };
  }

  const study = caseStudyBySlug[entry.slug];

  return {
    key: entry.slug,
    href: `/portfolio/${entry.slug}`,
    title: entry.title,
    kicker: entry.kicker,
    image: showcaseImage(entry.slug),
    alt: study.desktopImageAlt ?? study.title,
    tint: entry.tint,
  };
});
