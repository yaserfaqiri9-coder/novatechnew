import type { ProductIcon, ProductPageContent } from "./software-products";
import { mashalFaq, mashalIntroduction, mashalProblems, mashalWorkflow } from "./mashal";
import { mashalFeatureGroups } from "./mashal-features";

const icons: ProductIcon[] = ["file", "truck", "route", "warehouse", "money", "users", "report", "shield"];

/** The reference layout consumes the same published, verified Mashal catalogue. */
export const mashalProductContent: ProductPageContent = {
  slug: "oil-and-gas-software",
  path: "/oil-and-gas-software",
  name: "مشعل؛ نرم‌افزار نفت و گاز",
  heading: "مدیریت تجارت نفت و گاز افغانستان، از قرارداد تا مفاد",
  kicker: "ساخته‌شده برای تجارت نفت افغانستان",
  lead: "قرارداد، بارگیری، حمل، مخزن و فروش؛ معلومات شرکت نفت و گاز در یک سیستم.",
  seoTitle: "مشعل؛ نرم‌افزار مدیریت نفت و گاز افغانستان",
  seoDescription: mashalIntroduction,
  image: { src: "/images/portfolio/novatech-oil-and-gas-software-poster.webp", width: 1122, height: 1402, alt: "معرفی نرم‌افزار مشعل نواتیک برای مدیریت تجارت نفت و گاز" },
  highlights: mashalProblems.map((item, index) => ({ title: item.problem, text: item.solution, icon: icons[index] })),
  modules: mashalFeatureGroups.map((group, index) => ({ title: group.title, icon: icons[index % icons.length], summary: group.summary, points: [...group.features] })),
  workflow: mashalWorkflow.map(([step, text]) => ({ step, text })),
  comparison: mashalProblems.map(item => ({ topic: item.problem, before: `بررسی ${item.problem} در دفترها و فایل‌های جدا`, after: item.solution })),
  audience: ["واردکنندگان مواد نفتی", "شرکت‌های توزیع و فروش عمده", "دیپوها و مخازن", "شرکت‌های حمل و تانکر"],
  pricingFactors: ["بخش‌ها و جریان‌های کاری مورد نیاز شرکت", "تعداد کاربران و شیوهٔ دسترسی", "استقرار روی سرور شرکت یا زیرساخت آنلاین", "انتقال اطلاعات و تغییرات اختصاصی پس از نیازسنجی"],
  faq: mashalFaq.map(item => ({ ...item })),
  article: [
    { heading: "مشعل؛ یک منبع برای اطلاعات عملیاتی و مالی", paragraphs: [mashalIntroduction, "قرارداد، بارگیری، حمل، مخزن، فروش و حساب شرکا به هم وصل‌اند تا معلومات در فایل‌های جدا پخش نباشد."] },
    { heading: "راه‌اندازی متناسب با جریان واقعی شرکت", paragraphs: ["شیوهٔ استقرار، انتقال داده و آموزش کاربران پیش از راه‌اندازی بررسی می‌شود. برای انتخاب امکانات مناسب، دمو را بر اساس نیاز شرکت هماهنگ کنید."] },
  ],
  activities: ["واردات مواد نفتی", "توزیع و فروش عمده", "دیپو و مخازن", "حمل و تانکر", "فعالیت مرتبط دیگر"],
};
