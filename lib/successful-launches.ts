/** Owner-supplied launch announcements. Artwork is promotional, not event photography.
 * Describe only the delivery and capabilities explicitly stated in the posters. */
export type LaunchPoster = {
  src: string; width: number; height: number;
  thumb: string; thumbWidth: number; thumbHeight: number; alt: string;
};
export type SuccessfulLaunch = {
  slug: string; client: string; sector: string; summary: string;
  projectHref?: string; featured: boolean; posters: LaunchPoster[];
};

function poster(slug: string, alt: string): LaunchPoster {
  return {
    src: `/images/launches/${slug}-launch.webp`, width: 1122, height: 1402,
    thumb: `/images/launches/${slug}-thumb.webp`, thumbWidth: 480, thumbHeight: 600, alt,
  };
}

export const successfulLaunches: SuccessfulLaunch[] = [
  {
    slug: "alshefa-eye-hospital", client: "بیمارستان تخصصی چشم الشفا", sector: "خدمات صحی",
    summary: "طراحی و راه‌اندازی نرم‌افزار اختصاصی مدیریت شفاخانه برای بیمارستان تخصصی چشم الشفا توسط نواتیک.",
    projectHref: "/portfolio/alshefa-eye-hospital", featured: true,
    posters: [poster("alshefa-eye-hospital", "پوستر راه‌اندازی سیستم مدیریت بیمارستان تخصصی چشم الشفا توسط نواتیک")],
  },
  {
    slug: "belal-yousof-nazari", client: "شرکت بلال یوسف نظری", sector: "تولید پشم شیشه",
    summary: "راه‌اندازی سیستم اختصاصی مدیریت خرید، تولید، گدام و فروش برای شرکت تولید پشم شیشه بلال یوسف نظری.",
    projectHref: "/portfolio/belal-yousof-nazari", featured: true,
    posters: [poster("belal-yousof-nazari", "پوستر راه‌اندازی سیستم خرید، تولید، گدام و فروش شرکت بلال یوسف نظری")],
  },
  {
    slug: "saddiqi-mashal", client: "گروپ صدیقی", sector: "تجارت نفت و گاز",
    summary: "راه‌اندازی سیستم اختصاصی «مشعل» برای مدیریت تجارت نفت و گاز در همکاری نواتیک و گروپ صدیقی.",
    projectHref: "/portfolio/oil-and-gas-management-system", featured: true,
    posters: [poster("saddiqi-mashal", "پوستر راه‌اندازی سیستم مشعل برای مدیریت تجارت نفت و گاز گروپ صدیقی")],
  },
  {
    slug: "ayub-ansar", client: "کشتارگاه ایوب انصار", sector: "کشتارگاه و فرآوری مرغ",
    summary: "طراحی و راه‌اندازی نرم‌افزار اختصاصی کشتارگاه ایوب انصار توسط نواتیک.",
    projectHref: "/portfolio/ayub-ansar", featured: false,
    posters: [poster("ayub-ansar", "پوستر راه‌اندازی نرم‌افزار اختصاصی کشتارگاه ایوب انصار")],
  },
  {
    slug: "wesal-travel", projectHref: "/portfolio/wesal-travel", client: "وصال تراول", sector: "خدمات مسافرتی",
    summary: "راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس برای وصال تراول توسط نواتیک.", featured: false,
    posters: [poster("wesal-travel", "پوستر راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس وصال تراول")],
  },
  {
    slug: "arg-company", projectHref: "/portfolio/arg-company", client: "کمپنی ارگ", sector: "مدیریت شرکتی",
    summary: "راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس برای کمپنی ارگ توسط نواتیک.", featured: false,
    posters: [poster("arg-company", "پوستر راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس کمپنی ارگ")],
  },
  {
    slug: "wassa", projectHref: "/portfolio/wassa", client: "مؤسسه واسا (WASSA)", sector: "خدمات اجتماعی",
    summary: "راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس برای مؤسسه خدمات اجتماعی زنان واسا (WASSA).", featured: false,
    posters: [poster("wassa", "پوستر راه‌اندازی سیستم اختصاصی مدیریت و دیتابیس مؤسسه واسا WASSA")],
  },
  {
    slug: "zaitoon-zamarrod", projectHref: "/portfolio/zaitoon-zamarrod", client: "زیتون زمرد", sector: "مدیریت کسب‌وکار",
    summary: "راه‌اندازی سیستم برای مجموعه زیتون زمرد توسط نواتیک.", featured: false,
    posters: [poster("zaitoon-zamarrod", "پوستر راه‌اندازی سیستم نواتیک در مجموعه زیتون زمرد")],
  },
  {
    slug: "qaderi-motorcycle", projectHref: "/portfolio/qaderi-motorcycle", client: "قادری؛ افغان آریانا موتورسیکلت", sector: "موتورسیکلت",
    summary: "راه‌اندازی سیستم برای مجموعه قادری و معرفی همکاری نواتیک با قادری؛ افغان آریانا موتورسیکلت.", featured: false,
    posters: [
      poster("qaderi-motorcycle", "پوستر راه‌اندازی سیستم نواتیک برای قادری موتورسیکلت"),
      poster("qaderi-motorcycle-partnership", "پوستر همکاری نواتیک با قادری؛ افغان آریانا موتورسیکلت"),
    ],
  },
  {
    slug: "telionix", projectHref: "/portfolio/telionix", client: "Telionix", sector: "مدیریت کسب‌وکار",
    summary: "راه‌اندازی سیستم برای Telionix و ارائه راهکار اختصاصی برای مدیریت هوشمند این مجموعه.", featured: false,
    posters: [
      poster("telionix", "پوستر راه‌اندازی سیستم نواتیک برای Telionix"),
      poster("telionix-partnership", "پوستر همکاری نواتیک و Telionix برای راهکار اختصاصی مدیریت هوشمند"),
    ],
  },
  {
    slug: "mirwais-yaqoobi", projectHref: "/portfolio/mirwais-yaqoobi", client: "مرکز تشخیصیه میرویس یعقوبی", sector: "خدمات تشخیصی و صحی",
    summary: "راه‌اندازی سیستم برای مرکز تشخیصیه میرویس یعقوبی (MDC) توسط نواتیک.", featured: false,
    posters: [poster("mirwais-yaqoobi", "پوستر راه‌اندازی سیستم نواتیک در مرکز تشخیصیه میرویس یعقوبی MDC")],
  },
];

export const featuredLaunches = successfulLaunches.filter((launch) => launch.featured);
