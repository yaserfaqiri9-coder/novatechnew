import type { ProductIcon } from "./software-products";

/**
 * Hero content for the product pages, taken from the approved designs in
 * `mockups/products` (the restaurant page supplies the refined type scale).
 *
 * The device screen is an illustration of the product's own workflow with
 * sample values — the same convention the mockups used. It is labelled as a
 * sample on the page; nothing here is presented as a customer's real data.
 */

export type HeroScreenRow = {
  icon: ProductIcon;
  title: string;
  sub: string;
  value?: string;
  tone?: "done" | "warn" | "moving";
};

export type ProductHero = {
  /** Second headline line, set in the brand gradient. */
  accent: string;
  /** Soft-3D object for this product, file name in /images/products/hero. */
  object: string;
  screen: {
    title: string;
    subtitle: string;
    status?: string;
    tabs?: string[];
    rows: HeroScreenRow[];
    stats?: { value: string; label: string }[];
    footer: { label: string; value: string; cta: string };
  };
};

export const productHeroes: Record<string, ProductHero> = {
  "restaurant-pos": {
    accent: "سفارش و فروش، بدون کاغذ",
    object: "restaurant",
    screen: {
      title: "میز ۳",
      subtitle: "۳ مهمان · سالن اصلی",
      status: "باز",
      tabs: ["غذا", "نوشیدنی", "دسر"],
      rows: [
        { icon: "order", title: "کباب چوبی", sub: "غذا · آماده", value: "۳۵۰ ؋", tone: "done" },
        { icon: "kitchen", title: "قابلی پلو", sub: "غذا · در آشپزخانه", value: "۲۹۰ ؋", tone: "moving" },
        { icon: "order", title: "سالاد فصل", sub: "غذا · آماده", value: "۸۰ ؋", tone: "done" },
      ],
      footer: { label: "جمع سفارش", value: "۱٬۰۱۰ ؋", cta: "ارسال به آشپزخانه" },
    },
  },
  "supermarket-management-system": {
    accent: "فروش سریع، گدام روشن",
    object: "supermarket",
    screen: {
      title: "صندوق ۲",
      subtitle: "شیفت روز · باز",
      status: "آماده",
      rows: [
        { icon: "barcode", title: "روغن آفتابگردان ۱ لیتری", sub: "خوراکی · قفسه ۳", value: "۴۸۰ ؋" },
        { icon: "stock", title: "برنج سیله ۵ کیلو", sub: "غله · گدام", value: "۹۸۰ ؋" },
        { icon: "alert", title: "شکر ۱ کیلو", sub: "خوراکی · نزدیک به اتمام", value: "۲۱۰ ؋", tone: "warn" },
      ],
      footer: { label: "جمع ۳ قلم", value: "۱٬۶۷۰ ؋", cta: "پرداخت و صدور بل" },
    },
  },
  "warehouse-management-system": {
    accent: "هر حواله، یک سند",
    object: "warehouse",
    screen: {
      title: "گدام مرکزی",
      subtitle: "موجودی امروز",
      status: "به‌روز",
      tabs: ["موجودی", "ورود", "خروج", "انتقال"],
      rows: [
        { icon: "warehouse", title: "برنج سیله ۵ کیلو", sub: "گدام اصلی · ردیف ۲", value: "۱۲۴ بوری", tone: "done" },
        { icon: "alert", title: "روغن آفتابگردان", sub: "زیر حد موجودی", value: "۳ کارتن", tone: "warn" },
        { icon: "transfer", title: "بوره", sub: "گدام ۲ · در راه", value: "۵۸ بوری", tone: "moving" },
      ],
      stats: [
        { value: "۹", label: "حوالهٔ امروز" },
        { value: "۴۲", label: "قلم کالا" },
        { value: "۲", label: "گدام" },
      ],
      footer: { label: "هشدار کسری", value: "۳ قلم زیر حد", cta: "ثبت حوالهٔ خروج" },
    },
  },
  "logistics-management-system": {
    accent: "از مبدأ تا تحویل",
    object: "logistics",
    screen: {
      title: "مرسولهٔ ۴۸۲۱",
      subtitle: "کابل ← هرات · ۸۵۰ کارتن",
      status: "در راه",
      tabs: ["پیگیری", "بارنامه", "مصارف"],
      rows: [
        { icon: "file", title: "بارنامه صادر شد", sub: "۰۷:۱۰ · کابل", value: "تمام", tone: "done" },
        { icon: "truck", title: "خروج از کابل", sub: "۰۹:۴۵ · وسیله و راننده ثبت شد", value: "تمام", tone: "done" },
        { icon: "route", title: "در راه قندهار", sub: "قابل پاسخ به مشتری", value: "در راه", tone: "moving" },
      ],
      footer: { label: "تحویل در هرات", value: "فردا · ۱۴:۰۰", cta: "مشاهدهٔ بارنامه" },
    },
  },
  "travel-agency-system": {
    accent: "هر مسافر، یک پرونده",
    object: "travel",
    screen: {
      title: "احمد رحیمی",
      subtitle: "پروندهٔ مسافر · ۳ سفر",
      status: "فعال",
      rows: [
        { icon: "plane", title: "تکت پرواز", sub: "هرات ← مشهد · صادر شد", value: "۱ نفر", tone: "done" },
        { icon: "money", title: "کمیسیون ثبت شد", sub: "روی همین پرونده", value: "ثبت", tone: "done" },
        { icon: "calendar", title: "قسط دوم", sub: "سرِ موعد", value: "باقی", tone: "warn" },
      ],
      footer: { label: "مانده حساب مسافر", value: "۱ قسط", cta: "صدور بل و پیگیری اقساط" },
    },
  },
  "attendance-system": {
    accent: "بدون دفتر حاضری",
    object: "attendance",
    screen: {
      title: "حضور امروز",
      subtitle: "مکتب نور · شیفت صبح",
      status: "ثبت شد",
      rows: [
        { icon: "clock", title: "استاد کریمی", sub: "ورود ۰۷:۵۸ · شیفت صبح", value: "به‌موقع", tone: "done" },
        { icon: "alert", title: "خانم احمدی", sub: "ورود ۰۸:۰۶ · شیفت صبح", value: "تأخیر", tone: "warn" },
        { icon: "calendar", title: "آقای صافی", sub: "رخصتی ثبت‌شده", value: "رخصتی", tone: "moving" },
      ],
      footer: { label: "کارکرد این ماه", value: "۲۴ روز", cta: "محاسبهٔ معاش ماه" },
    },
  },
  "fuel-station-management-system": {
    accent: "هر لتر، از تانک تا راپور",
    object: "fuel",
    screen: {
      title: "وضعیت تانک‌ها",
      subtitle: "شیفت امروز · فعال",
      status: "فعال",
      rows: [
        { icon: "stock", title: "تانک ۱", sub: "دیزل · ۷۸٪", value: "۶۵۰ لتر", tone: "done" },
        { icon: "stock", title: "تانک ۲", sub: "پطرول · ۹۲٪", value: "۸۲۰ لتر", tone: "done" },
        { icon: "truck", title: "بارگیری", sub: "شرکت انرژی · در جریان", value: "در راه", tone: "moving" },
      ],
      footer: { label: "موجودی کل سوخت", value: "۱٬۴۱۰ لتر", cta: "مشاهدهٔ گزارش سوخت" },
    },
  },
  "tailoring-management-system": {
    accent: "سفارش، اندازه، تحویل",
    object: "tailoring",
    screen: {
      title: "سفارش‌های امروز",
      subtitle: "کارگاه · فعال",
      status: "فعال",
      rows: [
        { icon: "scissors", title: "خرق نو", sub: "طراحی شده · ۲ عدد", value: "آماده", tone: "done" },
        { icon: "ruler", title: "خرق پیشنهادی", sub: "اندازه ثبت شده", value: "در جریان", tone: "moving" },
        { icon: "calendar", title: "تحویل سفارش", sub: "نزدیک به موعد", value: "فردا", tone: "warn" },
      ],
      footer: { label: "مجموع کارهای امروز", value: "۳ سفارش", cta: "مشاهدهٔ جزئیات سفارش" },
    },
  },
  "accounting-software": {
    accent: "حسابات روشن، تصمیم مطمئن",
    object: "accounting",
    screen: {
      title: "سند مالی",
      subtitle: "ماه جاری · ثبت شده",
      status: "ثبت",
      rows: [
        { icon: "wallet", title: "دریافت از مشتری", sub: "بانک · افغانی", value: "ثبت", tone: "done" },
        { icon: "currency", title: "پرداخت به تأمین‌کننده", sub: "دالر · نرخ روز", value: "ثبت", tone: "done" },
        { icon: "money", title: "مصرف اداری", sub: "دسته‌بندی شده", value: "ثبت", tone: "done" },
      ],
      footer: { label: "وضعیت ماه", value: "مانده‌ها به‌روز", cta: "مشاهدهٔ راپور مالی" },
    },
  },
  "oil-and-gas-software": {
    accent: "از قرارداد تا مفاد",
    object: "oil-gas",
    screen: {
      title: "قرارداد خرید دیزل",
      subtitle: "شرکت · در جریان",
      status: "فعال",
      rows: [
        { icon: "file", title: "بارگیری", sub: "اسناد ثبت شد", value: "ثبت", tone: "done" },
        { icon: "truck", title: "حمل", sub: "در راه مقصد", value: "در راه", tone: "moving" },
        { icon: "money", title: "فروش و مانده", sub: "حساب مشتری", value: "ثبت", tone: "done" },
      ],
      footer: { label: "مفاد قرارداد", value: "از اسناد واقعی", cta: "مشاهدهٔ گزارش" },
    },
  },
};
