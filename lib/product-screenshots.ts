export type ProductScreenshot = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

/** Original screenshots supplied by the owner; shared across product surfaces. */
const screenshotsByProduct: Record<string, ProductScreenshot[]> = {
  "alshefa-eye-hospital": [
    { src: "/images/products/screenshots/hospital-desktop.webp", width: 1103, height: 1888, alt: "نمای دسکتاپ سیستم شفاخانه؛ داشبورد مراجعات و بخش‌ها" },
    { src: "/images/products/screenshots/hospital-mobile.webp", width: 410, height: 2439, alt: "نمای موبایل سیستم مدیریت شفاخانه" },
  ],
  "tailoring-management-system": [
    { src: "/images/products/screenshots/tailoring-desktop.webp", width: 1593, height: 1517, alt: "نمای دسکتاپ سیستم خیاطی؛ ثبت مشتری، اندازه لباس و پرداخت" },
    { src: "/images/products/screenshots/tailoring-mobile.webp", width: 1320, height: 8673, alt: "نمای موبایل سیستم خیاطی؛ فورم ثبت مشتری و اندازه لباس" },
  ],
  "restaurant-pos": [
    { src: "/images/products/screenshots/restaurant-pos-mobile.webp", width: 1320, height: 5004, alt: "نمای فروش سیستم رستورانت؛ محصولات، سبد خرید و ثبت فاکتور" },
    { src: "/images/products/screenshots/restaurant-dashboard-mobile.webp", width: 1320, height: 11823, alt: "نمای داشبورد سیستم رستورانت؛ منو، سفارش‌ها و فروش" },
  ],
};

// The supplied tailoring screen carries Zaitoon Zamarrod's customer branding.
export const productScreenshots: Record<string, ProductScreenshot[]> = {
  ...screenshotsByProduct,
  "zaitoon-zamarrod": screenshotsByProduct["tailoring-management-system"],
};
