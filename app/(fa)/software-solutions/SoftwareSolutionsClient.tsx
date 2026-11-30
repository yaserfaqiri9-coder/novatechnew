import Image from "next/image";
import Link from "next/link";
import { Check, ChevronDown, Phone } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { companyInfo } from "@/lib/site-content";
import { nazerScope } from "@/lib/software-products";
import ServiceFaq from "@/components/ServiceFaq";
import { softwareSolutionsFaq } from "./faq-items";
import LeadForm from "@/components/LeadForm";
import WorkProcess from "@/components/WorkProcess";
const BRAND_IMAGE_BASE = "/images/brand-registration-discount";

const heroServices = [
  {
    title: "نرم‌افزارهای یکپارچه مالی",
    description: "مدیریت حساب‌ها، صرافی و تبادلات ارزی.",
    image: `${BRAND_IMAGE_BASE}/brand-ownership.png`,
  },
  {
    title: "سیستم‌های داشبورد مدیریتی",
    description: "گزارش‌گیری زنده از فروش و منابع بشری.",
    image: `${BRAND_IMAGE_BASE}/brand-naming.png`,
  },
  {
    title: "راهکارهای لجستیک و فروش",
    description: "نرم‌افزارهای POS رستورانت و مدیریت باربری.",
    image: `${BRAND_IMAGE_BASE}/company-registration.png`,
  },
  {
    title: "سیستم‌های اداری و سازمانی",
    description: "مدیریت حضور و غیاب و کارهای اداری شرکت‌ها.",
    image: `${BRAND_IMAGE_BASE}/trade-license.png`,
  },
];



const serviceOptions = [
  "سیستم مدیریت لجستیک و باربری",
  "نرم‌افزار فروش رستورانت (POS)",
  "نرم‌افزار سوپرمارکت و فروشگاه",
  "سیستم مدیریت گدام",
  "نرم‌افزار کارگاه خیاطی",
  "مدیریت یکپارچه شرکت‌های سیاحتی",
  "سیستم هوشمند حضور و غیاب",
  "نرم‌افزار اختصاصی دیگر"
];

/**
 * The home page "آنچه ساخته‌ایم" systems, in the same order, minus the warehouse
 * card: nine cards fill the three-column grid in three full rows. Each card with
 * an `href` is a link through its title (stretched over the whole card).
 */
const detailedServices: {
  title: string;
  image: string;
  /** Product or case-study page the card links to. */
  href?: string;
  description: string;
  items: readonly string[];
}[] = [
  {
    title: "سیستم مدیریت لجستیک و باربری",
    image: "/images/software/novatech-logistics-card.webp",
    href: "/portfolio/logistics-management-system",
    description: "رهگیری کالاها از مبدأ تا مقصد، مدیریت ناوگان حمل‌ونقل و کنترل دقیق بارنامه‌ها به ساده‌ترین شکل.",
    items: [
      "صدور سریع و خودکار بارنامه",
      "مدیریت ناوگان و رانندگان",
      "پیگیری وضعیت لحظه‌ای مرسولات",
      "گزارش‌گیری دقیق مصارف و عواید"
    ]
  },
  {
    title: "مشعل؛ نرم‌افزار مدیریت نفت و گاز",
    image: "/images/software/novatech-oil-gas-erp-card.webp",
    href: "/oil-and-gas-software",
    description: "قرارداد، بارگیری، حمل، تانک، فروش، حساب شرکا و راپور مفاد شرکت‌های نفت و گاز را در یک سیستم به هم وصل می‌کند.",
    items: [
      "مدیریت قرارداد و بارگیری",
      "حمل با تانکر و کالای در راه",
      "موجودی تانک‌ها و فروش",
      "حساب شرکا و راپور مفاد"
    ]
  },
  {
    title: "نرم‌افزار فروش رستورانت (POS)",
    image: "/images/software/novatech-restaurant-pos-card.webp",
    href: "/portfolio/restaurant-pos",
    description: "ثبت سریع سفارشات، مدیریت میزها، کنترل موجودی آشپزخانه و حسابداری روزانه با رابط کاربری ساده.",
    items: [
      "ثبت سفارش سریع با رابط لمسی",
      "ارتباط مستقیم سالن با آشپزخانه",
      "مدیریت موجودی مواد اولیه",
      "گزارش‌گیری فروش روزانه و شیفتی"
    ]
  },
  {
    title: "نرم‌افزار تانک تیل (پمپ استیشن)",
    image: "/images/software/novatech-fuel-station-card.webp",
    href: "/portfolio/fuel-station-management-system",
    description: "مدیریت ساده‌تر، دقیق‌تر و هوشمندانه‌تر پمپ استیشن؛ از فروش روزانه تیل تا موجودی تانک‌ها و حساب مشتریان.",
    items: [
      "ثبت فروش روزانه پطرول، دیزل و روغنیات",
      "کنترل موجودی تانک‌ها و تیل رسیده",
      "حساب مشتریان و فروش قرضه",
      "گزارش فروش روزانه و شیفتی"
    ]
  },
  {
    title: "نرم‌افزار سوپرمارکت و فروشگاه",
    image: "/images/software/novatech-retail-card.webp",
    href: "/portfolio/supermarket-management-system",
    description: "فروش با بارکد، کنترل موجودی و تاریخ انقضا و حساب مشتریان و تامین‌کنندگان در یک سیستم واحد.",
    items: [
      "فروش سریع با بارکد و صندوق فروش",
      "کنترل موجودی و هشدار کسری",
      "قیمت‌گذاری و محاسبه مفاد هر قلم",
      "گزارش فروش روزانه و شیفتی"
    ]
  },
  {
    title: "ناظر؛ نرم‌افزار حسابداری",
    image: "/images/software/novatech-accounting-card.webp",
    href: "/accounting-software",
    description: "ثبت روزانه حسابات، دریافت و پرداخت، مصارف و راپورهای مالی در یک نرم‌افزار؛ با کار هم‌زمان به افغانی و دالر.",
    items: nazerScope
  },
  {
    title: "سیستم هوشمند حضور و غیاب",
    image: "/images/software/novatech-attendance-card.webp",
    href: "/portfolio/attendance-system",
    description: "ثبت دقیق ورود و خروج پرسنل، محاسبه کارکرد، مدیریت رخصتی‌ها و اتصال مستقیم به سیستم معاشات.",
    items: [
      "ثبت خودکار ترددها و شیفت‌ها",
      "مدیریت رخصتی‌ها و اضافه‌کاری",
      "محاسبه سریع معاش پایان ماه",
      "گزارش‌گیری دقیق برای مدیر منابع بشری"
    ]
  },
  {
    title: "مدیریت یکپارچه شرکت‌های سیاحتی",
    image: "/images/software/novatech-travel-agency-card.webp",
    href: "/portfolio/travel-agency-system",
    description: "مدیریت تورها، تکت‌ها، اطلاعات مسافران و حسابداری شرکت سیاحتی در یک سیستم یکپارچه.",
    items: [
      "ثبت و مدیریت اطلاعات تور و پرواز",
      "بایگانی دقیق اطلاعات مسافران",
      "حسابداری اختصاصی خدمات سیاحتی",
      "صدور بل و پیگیری اقساط"
    ]
  },
  {
    title: "نرم‌افزار کارگاه خیاطی",
    image: "/images/software/novatech-tailoring-card.webp",
    href: "/portfolio/tailoring-management-system",
    description: "ثبت سفارش و اندازه مشتری، پیگیری مراحل دوخت و محاسبه کارکرد خیاط در یک سیستم.",
    items: [
      "ثبت سفارش و اندازه‌های مشتری",
      "پیگیری مراحل دوخت و تاریخ تحویل",
      "محاسبه کارکرد و مزد خیاط",
      "حساب مشتری، بیعانه و باقی‌مانده"
    ]
  }
];

const trustHighlights = [
  {
    image: "/images/design-landings/box-04.png",
    title: "تحلیل دقیق فرایندها",
    description: "قبل از اجرا، ساختار کسب و کار و نیازهای واقعی شما بررسی می شود.",
  },
  {
    image: "/images/design-landings/box-03.png",
    title: "اجرای امن و قابل توسعه",
    description: "پایگاه داده و نرم افزار به شکلی طراحی می شود که در آینده هم قابل رشد باشد.",
  },
  {
    image: "/images/design-landings/box-02.png",
    title: "تجربه عملی در پروژه های اجرا شده",
    description: "سیستم های معرفی شده در این صفحه نمونه هایی از پروژه های تحویل داده شده نواتیک هستند.",
  },
  {
    image: "/images/design-landings/box-01.png",
    title: "پشتیبانی بعد از استقرار",
    description: "بعد از استقرار هم برای آموزش، توسعه و رفع نیازهای جدید کنار شما هستیم.",
  },
];


function TextField({
  name,
  placeholder,
  type = "text",
  dir = "rtl",
}: {
  name: string;
  placeholder: string;
  type?: string;
  dir?: "rtl" | "ltr";
}) {
  return (
    <div className="flex flex-col gap-2 transition-all w-full">
      <div className="relative w-full">
        <input
          className={`w-full py-3 px-6 rounded-xl border border-gray-100 bg-gray-50 transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 outline-none text-right placeholder:text-gray-400 ${dir === "ltr" ? "text-left" : "text-right"}`}
          id={`software-solutions-${name}`}
          name={name}
          type={type}
          inputMode={type === "tel" ? "tel" : undefined}
          autoComplete={type === "tel" ? "tel" : "name"}
          required
          aria-label={placeholder}
          placeholder={placeholder}
          dir={dir}
        />
      </div>
    </div>
  );
}

function SelectField({ name, placeholder, options }: { name: string; placeholder: string; options: string[] }) {
  return (
    <div className="w-full relative group select-none">
      <select id={`software-solutions-${name}`} name={name} aria-label={placeholder} className="w-full flex justify-between items-center bg-gray-50 px-6 py-3 rounded-xl border border-gray-100 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10 outline-none transition-all appearance-none font-medium text-gray-700">
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 size-[18px] text-gray-400 group-focus-within:text-primary transition-colors" />
    </div>
  );
}

export default function SoftwareSolutionsClient() {
  return (
    <div className="legacy-service-page min-h-screen relative mx-auto w-full bg-white overflow-x-hidden" dir="rtl">
      <section
        id="order"
        className="max-w-6xl m-auto px-5 md:px-0 pt-10 md:pt-14"
      >
        <Breadcrumbs
          items={[
            { name: "صفحه اصلی", path: "/" },
            { name: "توسعه نرم افزار اختصاصی", path: "/software-solutions" },
          ]}
        />
        <div className="flex flex-col items-center text-center gap-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-[#0c7668]">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true"></span>
            نرم‌افزار اختصاصی · هرات
          </span>
          <h1 className="service-hero-title w-full max-w-3xl">
            توسعه <span className="text-primary">نرم‌افزار اختصاصی</span> برای
            کسب‌وکارهای افغانستان
          </h1>
          <p className="text-gray-500 text-[0.95rem] md:text-base leading-8 text-center max-w-2xl">
            سیستم مالی، گدام، فروش، لجستیک و منابع بشری؛ ساخته‌شده روی دیتابیسی
            که برای فرایند شما طراحی می‌شود و با رشد کار قابل توسعه می‌ماند.
          </p>

          <div className="flex flex-col sm:flex-row w-full justify-center gap-2.5 mt-1">
            <a
              href="#consultation"
              className="py-3 px-7 bg-primary hover:opacity-90 transition-all duration-300 text-white text-sm font-bold rounded-xl text-center"
            >
              دریافت مشاوره رایگان
            </a>
            <a
              href="#services"
              className="py-3 px-7 border border-gray-200 text-gray-700 hover:text-primary hover:border-primary transition-all duration-300 rounded-xl text-center text-sm font-bold"
            >
              مشاهده نرم‌افزارها
            </a>
          </div>

          <div className="relative w-full max-w-5xl mt-4">
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-[40px]"></div>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[28px] bg-[#e7e7e7] shadow-[0_25px_80px_rgba(15,15,15,0.08)]">
              <Image
                src="/images/software/nuflow-hero.webp"
                alt="نرم‌افزار اختصاصی نواتیک روی تبلت و موبایل"
                fill
                priority
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 w-full mt-4">
            {heroServices.map((item) => (
              <div
                key={item.title}
                className="rounded-[24px] border border-gray-200/80 bg-white/95 backdrop-blur-sm p-4 md:p-5 shadow-[0_10px_30px_rgba(15,15,15,0.05)] flex items-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_rgba(15,15,15,0.08)] hover:border-primary/20"
              >
                <div className="relative size-14 shrink-0 rounded-[18px] overflow-hidden bg-primary/5 ring-1 ring-primary/10">
                  <Image src={item.image} alt={item.title} fill className="object-contain p-2.5" />
                </div>
                <div className="flex flex-col gap-1 text-right">
                  <span className="bold text-gray-900 text-sm md:text-base">{item.title}</span>
                  <span className="text-sm text-gray-500 leading-6">{item.description}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="why-trust"
        className="max-w-5xl m-auto mt-16 md:mt-20 px-5 xl:px-0"
      >
        <div className="flex flex-col justify-center items-start md:items-center gap-2 md:gap-5 w-full">
          <span className="text-gray-500 font-bold text-sm">
            دلایل انتخاب {companyInfo.brandName}
          </span>
          <h2 className="text-primary font-bold fat text-3xl mb-3 leading-normal">
            چرا
            <b className="text-[#0F0F0F] leading-normal">
              {" "}
              نرم افزار اختصاصی نواتیک
            </b>
            {" "}برای کسب و کارها کاربردی است؟
          </h2>
          <p className="text-gray-700 font-bold leading-7 text-justify">
            بیشتر مشکلات نرم افزاری از ساختار داده شروع می شود، نه از ظاهر
            برنامه. ما اول فرایند و داده کسب و کار را مدل می کنیم، بعد سیستم را
            روی آن می سازیم؛ به همین دلیل افزودن شعبه، ماژول یا گزارش جدید بعداً
            نیاز به بازنویسی ندارد.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 mt-5 md:mt-10 gap-4 xl:gap-10">
          <div className="col-span-2 md:pl-10 relative h-auto flex justify-center items-center">
            <Image
              alt="نمای کلی نرم افزارها"
              loading="lazy"
              width={800}
              height={800}
              sizes="(max-width: 768px) 100vw, 66vw"
              className="rounded-xl w-full h-auto cursor-pointer z-10"
              src="/images/portfolio/novatech-financial-exchange-system.png"
            />
          </div>
          <div className="col-span-1 flex flex-col gap-4 py-2">
            {trustHighlights.map((item) => (
              <div key={item.title} className="flex justify-center items-start gap-3">
                <Image
                  alt={item.title}
                  loading="lazy"
                  width={60}
                  height={60}
                  src={item.image}
                />
                <p className="flex flex-col justify-center items-start text-right">
                  <span className="font-bold text-lg text-gray-900">{item.title}</span>
                  <span className="text-gray-600 text-sm leading-6">
                    {item.description}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="max-w-6xl mx-auto mt-24 px-5">
        <div className="w-full flex-col justify-center items-start gap-4 flex mb-10">
          <span className="text-gray-500 font-bold text-sm">
            نمونه نرم افزارهای اجرا شده
          </span>
          <h2 className="fat text-3xl font-black leading-normal">
            سیستم ها و نرم افزارهای
            <strong className="text-primary"> اختصاصی </strong>
            ما
          </h2>
          <span className="text-gray-600 text-sm bold leading-8">
            هر کارت یک دسته از سیستم هایی است که برای مدیریت عملیات، گزارش گیری،
            فروش، منابع بشری یا داده های مالی می سازیم. هر کدام قابل شخصی سازی
            برای مدل کاری شماست.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {detailedServices.map((service) => (
            <div
              key={service.title}
              className="group relative overflow-hidden bg-white rounded-[28px] border border-gray-200/80 shadow-[0_20px_55px_rgba(15,15,15,0.06)] p-4 md:p-5 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_70px_rgba(15,15,15,0.1)] hover:border-primary/20"
            >
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative aspect-[4/3] rounded-[22px] overflow-hidden bg-background">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="pointer-events-none select-none object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-70"></div>
              </div>
              <div className="flex items-start justify-between gap-4 text-right">
                <div className="flex flex-col gap-2">
                  <h3 className="fat !text-lg text-foreground">
                    {service.href ? (
                      <Link
                        href={service.href}
                        className="after:absolute after:inset-0 after:rounded-[28px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-primary group-hover:text-primary transition-colors"
                      >
                        {service.title}
                      </Link>
                    ) : (
                      service.title
                    )}
                  </h3>
                  <p className="text-sm text-gray-500 leading-7">{service.description}</p>
                </div>
                <span className="shrink-0 bg-primary/10 text-primary rounded-2xl p-2.5 ring-1 ring-primary/10">
                  <Check className="size-4" aria-hidden="true" />
                </span>
              </div>
              {service.items.length > 0 && (
              <ul className="flex flex-col gap-3 pt-1 border-t border-gray-100">
                {service.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-gray-600 text-sm leading-7">
                    <span className="bg-gray-100 text-primary rounded-full p-1 mt-1 ring-1 ring-gray-200">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="process" className="max-w-6xl mx-auto mt-24 px-5" aria-labelledby="process-title">
        <div className="w-full flex-col justify-center items-start gap-4 flex mb-10">
          <span className="text-gray-500 font-bold text-sm">مسیر همکاری</span>
          <h2 id="process-title" className="fat text-3xl font-black leading-normal">
            روش کار ما؛ از <strong className="text-primary">تحلیل</strong> تا پشتیبانی
          </h2>
        </div>
        <WorkProcess />
      </section>

      {/* CTA Section - World Class Logic */}
      <section id="consultation" className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-[#45505F] rounded-[4rem] p-12 md:p-20 relative overflow-hidden flex flex-col lg:flex-row items-center gap-16 shadow-2xl shadow-gray-900/20">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-[100px]"></div>
            
            <div className="flex-1 flex flex-col gap-8 text-center lg:text-right relative z-10">
              <h2 className="fat text-4xl md:text-5xl text-white leading-[1.3]">
                آماده هوشمندسازی <br />
                <span className="text-primary">مدیریت داده‌هایتان</span> هستید؟
              </h2>
              <p className="text-gray-300 text-xl leading-relaxed">
                شماره خود را ثبت کنید تا کارشناسان فنی ما برای ارائه مشاوره رایگان و تحلیل سناریو با شما تماس بگیرند.
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-4 text-white/60">
                <Check className="text-primary" aria-hidden="true" />
                <span>مشاوره رایگان و تخصصی</span>
              </div>
            </div>

            <div className="flex-1 w-full max-w-md relative z-10">
              <LeadForm source="software-solutions" className="bg-white p-10 rounded-[3rem] shadow-2xl flex flex-col gap-5 border border-white/20">
                <div className="text-center mb-4">
                  <h3 className="fat text-2xl text-gray-900 mb-2">ثبت درخواست مشاوره</h3>
                  <p className="text-gray-500 text-sm">اطلاعات خود را وارد کنید</p>
                </div>
                <TextField name="name" placeholder="نام و تخلص" />
                <TextField name="phone" type="tel" placeholder="شماره تماس (مثلاً 07...)" dir="ltr" />
                {/* LeadForm reads `activity`; the chosen service travels with the lead. */}
                <SelectField name="activity" placeholder="نوع خدمت مورد نظر" options={serviceOptions} />
                <button type="submit" className="w-full py-5 bg-primary text-text-dark fat text-lg rounded-2xl hover:brightness-110 hover:shadow-2xl hover:shadow-primary/30 transition-all transform active:scale-95 mt-2">
                  ارسال درخواست و تماس
                </button>
              </LeadForm>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <ServiceFaq items={softwareSolutionsFaq} heading="سوالات متداول درباره نرم افزار اختصاصی" />
        </div>
      </section>
      
    </div>
  );
}
