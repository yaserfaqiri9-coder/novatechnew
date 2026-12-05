import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Mail, MapPin, Phone } from "lucide-react";

import JsonLd from "@/components/JsonLd";
import LazyVideo from "@/components/LazyVideo";
import ui from "@/components/SitePage.module.css";
import about from "./About.module.css";
import HeroSlider, { type HeroSlide } from "./HeroSlider";
import { buildMetadata } from "@/lib/metadata";
import { ORGANIZATION_ID, breadcrumbSchema, faqSchema, graph, webPageSchema } from "@/lib/seo";
import { services, type ServiceKey } from "@/lib/services";
import { companyHistory, companyInfo, companyMetrics } from "@/lib/site-content";
import { teamMembers } from "@/lib/team";

/** Owner-confirmed total of delivered systems and websites; shown as "more than". */
const DELIVERED_PROJECTS = companyMetrics.deliveredSystemsAndWebsites;

const breadcrumbs = [
  { name: "صفحه اصلی", path: "/" },
  { name: "درباره ما", path: "/about" },
];

const description = `درباره ${companyInfo.nameFa} (${companyInfo.nameEn}) در هرات: تیم، محصولات ناظر و مشعل، روش تحلیل، توسعه، نصب و پشتیبانی و اطلاعات دفتر.`;

export const metadata = buildMetadata({
  fullTitle: `درباره ${companyInfo.nameFa} | هرات`,
  title: "درباره ما",
  description,
  path: "/about",
  image: "/images/about/novatech-office-team.webp",
  imageAlt: "تیم نواتیک در دفتر هرات",
});

/**
 * Questions people ask before working with the company. Every answer restates a
 * fact already published on this page or on the Herat, contact and product
 * pages; nothing here is a new claim.
 */
const faq = [
  {
    question: "نواتیک از چه زمانی فعالیت می کند؟",
    answer:
      `فعالیت اولیه نواتیک در سال ${companyHistory.activityStarted} با تحلیل فرایندهای مالی و ساخت ابزارهای ثبت اطلاعات آغاز شد. پروژه‌های تجارتی دیتابیس اختصاصی و نرم‌افزار حسابداری از ${companyHistory.commercialProjectsStarted} شروع شدند. تیم محصول در ${companyHistory.productTeamFormed} شکل گرفت و گسترش راهکارهای عملیاتی در ${companyHistory.operationalSystemsExpanded} ادامه یافت. تاریخ عرضهٔ نخست ناظر و مشعل در منابع پروژه ثبت نشده است.`,
  },
  {
    question: "ناظر و مشعل محصول خود نواتیک هستند؟",
    answer:
      "بله. ناظر نرم افزار حسابداری و مدیریت مالی نواتیک است و مشعل ERP تخصصی نواتیک برای شرکت های نفت و گاز افغانستان. هر دو را می توان پیش از تصمیم گیری در دمو دید.",
  },
  {
    question: "همکاری با نواتیک از کجا شروع می شود؟",
    answer:
      "از یک جلسه برای شناخت نیاز. در این جلسه فرایند فعلی کارتان مرور می شود، مشخص می شود نسخه آماده کافی است یا سیستم اختصاصی لازم است، و برآورد قیمت بعد از همین مرحله اعلام می شود.",
  },
  {
    question: "بعد از تحویل نرم افزار، پشتیبانی چطور انجام می شود؟",
    answer:
      "آموزش کاربران بخشی از تحویل است. بعد از راه اندازی، رفع اشکال و تغییرات لازم طبق توافق پشتیبانی ادامه پیدا می کند و مشتریان هرات می توانند حضوری هم مراجعه کنند.",
  },
  {
    question: "با کسب و کارهای خارج از هرات هم کار می کنید؟",
    answer:
      "بله. دفتر و تیم در هرات هستند و کار با مشتریان این شهر حضوری پیش می رود؛ برای مجموعه هایی در ولایات دیگر افغانستان، جلسات و آموزش به صورت آنلاین انجام می شود.",
  },
];

const stats = [
  {
    // Company-wide total of delivered projects, as confirmed by the owner
    // (Mehr 1405). The portfolio board shows a selection of these, not all.
    value: `بیش از ${DELIVERED_PROJECTS}`,
    label: "سیستم و وب سایت تحویل شده",
  },
  {
    value: "۶",
    label: "حوزه کاری تحت پوشش نرم افزارها",
  },
  {
    // Founded in 1395. "بیش از ۹" stays true for any month of 1395 and any
    // date after Mehr 1405; a bare "۹" or "۱۰" would be wrong for part of it.
    value: "بیش از ۹",
    label: `سال تجربه کاری؛ آغاز فعالیت ${companyHistory.activityStarted}`,
  },
];

const timelineItems = [
  {
    year: companyHistory.activityStarted,
    title: "آغاز فعالیت نواتیک",
    description:
      "همه چیز از تحلیل فرایندهای مالی و ساخت ابزارهای ساده برای ثبت دقیق اطلاعات کسب و کارها شروع شد.",
  },
  {
    year: companyHistory.commercialProjectsStarted,
    title: "ورود به پروژه های حرفه ای",
    description:
      "در این مرحله طراحی دیتابیس های اختصاصی و توسعه اولین نسخه های نرم افزار حسابداری برای مشتریان واقعی آغاز شد.",
  },
  {
    year: companyHistory.productTeamFormed,
    title: "تشکیل تیم محصول",
    description:
      "تیم فنی، تحلیل کسب و کار و پشتیبانی کنار هم قرار گرفتند تا راهکارهایی یکپارچه برای حسابداری، گزارش گیری و اتوماسیون ساخته شود.",
  },
  {
    year: companyHistory.operationalSystemsExpanded,
    title: "توسعه راهکارهای سازمانی",
    description:
      "سبد کاری به سیستم های عملیاتی گسترده تر شد: لجستیک، فروش رستورانت، شرکت سیاحتی و حضور و غیاب، در کنار حسابداری و طراحی سایت.",
  },
];

/** What the team does end to end, as chips under the hero lead. */
const heroScope = ["تحلیل فرایند", "طراحی دیتابیس", "انتقال اطلاعات", "آموزش و پشتیبانی"];

/**
 * The three steps every project goes through. They used to sit on the home page
 * beside the intro statement; the timeline above says when things happened, so
 * this belongs here — it says how the work is done.
 */
const methodSteps = [
  {
    number: "۰۱",
    title: "اول می‌فهمیم",
    text: "فرآیند مالی و عملیاتی شما را بررسی می‌کنیم؛ راهکار از شناخت مسئله شروع می‌شود.",
  },
  {
    number: "۰۲",
    title: "منسجم می‌سازیم",
    text: "دیتابیس، نرم‌افزار و سایت را در یک مسیر می‌بینیم؛ برای اطلاعات منظم و کار روزانه ساده‌تر.",
  },
  {
    number: "۰۳",
    title: "کنار شما می‌مانیم",
    text: "با انتقال اطلاعات، آموزش و پشتیبانی، راهکار را به بخشی از جریان واقعی کار تبدیل می‌کنیم.",
  },
];

/** Office photos for the hero slider, in order. */
const heroSlides: HeroSlide[] = [
  {
    src: "/images/about/novatech-office-team.webp",
    alt: "تیم نواتیک پشت میز کار در دفتر هرات، زیر لوگوی نواتیک",
  },
  {
    src: "/images/about/novatech-team-at-work.webp",
    alt: "اعضای تیم نواتیک در حال کار پشت سیستم ها در دفتر هرات",
    position: "70% 45%",
  },
];

/** The two products lead the list and carry a tag. */
const productKeys: ServiceKey[] = ["oil-and-gas-software", "accounting-software"];

const orderedServices = [
  ...services.filter((service) => productKeys.includes(service.key)),
  ...services.filter((service) => !productKeys.includes(service.key)),
];

export default function Page() {
  return (
    <div className={`${ui.page} ${about.page} min-h-screen`}>
      <JsonLd
        data={graph(
          {
            ...webPageSchema({
              path: "/about",
              name: `درباره ${companyInfo.brandName}`,
              description,
            }),
            "@type": "AboutPage",
            mainEntity: { "@id": ORGANIZATION_ID },
          },
          breadcrumbSchema(breadcrumbs),
          faqSchema(faq),
        )}
      />

      {/* ---- Hero: statement + the office itself ---------------------------- */}
      <section className={about.hero}>
        <div className={ui.container}>
          {/* Short, centred heading. The one-sentence lead names the company,
              its city and both products, so search and AI answers can quote it
              as is; the chips list what the team does end to end. */}
          <header className={about.heroHead}>
            <p className={about.heroEyebrow}>هرات · از {companyHistory.activityStarted}</p>
            <h1 className={about.heroTitle}>
              درباره <span>{companyInfo.brandName}</span>
            </h1>
            <p className={about.heroLead}>
              تیم نرم‌افزاری {companyInfo.brandName} در هرات؛ سازنده{" "}
              <Link href="/oil-and-gas-software">مشعل</Link> برای نفت و گاز و{" "}
              <Link href="/accounting-software">ناظر</Link> برای حسابداری.
            </p>
            <ul className={about.heroScope}>
              {heroScope.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </header>

          <HeroSlider slides={heroSlides} caption="دفتر نواتیک، هرات" />

          <dl className={about.stats}>
            {stats.map((item) => (
              <div key={item.label} className={about.stat}>
                <dt className={about.statLabel}>{item.label}</dt>
                <dd className={about.statValue}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---- Story: film of the team at work beside the years -------------- */}
      <section className={`${ui.section} ${ui.container}`} aria-labelledby="about-story-title">
        <div className={about.story}>
          <figure className={about.storyFigure}>
            <LazyVideo
              src="/media/novatech-about-story-h264.mp4"
              start="idle"
              phones="autoplay"
              poster="/images/about/novatech-team-at-work.webp"
              aria-label="اعضای تیم نواتیک در حال کار پشت سیستم ها در دفتر هرات"
            />
            <span className={about.storyBadge}>
              <b>{companyHistory.activityStarted}</b>
              آغاز فعالیت در هرات
            </span>
          </figure>

          <div>
            <p className={ui.eyebrow}>داستان نواتیک</p>
            <h2 id="about-story-title" className={ui.sectionTitle}>
              از ابزارهای ساده ثبت اطلاعات تا سیستم‌های سازمانی
            </h2>
            <ol className={about.timeline}>
              {timelineItems.map((item) => (
                <li key={item.year} className={about.step}>
                  <span className={about.stepYear}>{item.year}</span>
                  <div>
                    <h3 className={about.stepTitle}>{item.title}</h3>
                    <p className={about.stepText}>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---- Method: how the work is done ----------------------------------- */}
      <section className={`${ui.section} ${ui.container}`} aria-labelledby="about-method-title">
        <div className={about.sectionHead}>
          <div>
            <p className={ui.eyebrow}>روش کار</p>
            <h2 id="about-method-title" className={ui.sectionTitle}>
              سه مرحله‌ای که هر راهکار از آن می‌گذرد
            </h2>
          </div>
          <p className={about.sectionHeadText}>
            همین مسیر در هر پروژه تکرار می‌شود: از بررسی جریان مالی و عملیاتی تا آموزش کاربران و
            ماندن در کنار تیم شما.
          </p>
        </div>

        <ol className={about.method}>
          {methodSteps.map((step) => (
            <li key={step.number} className={about.methodStep}>
              <span className={about.methodNumber} aria-hidden="true">{step.number}</span>
              <h3 className={about.methodTitle}>{step.title}</h3>
              <p className={about.methodText}>{step.text}</p>
            </li>
          ))}
        </ol>

        <blockquote className={about.quote}>
          <p>«{companyInfo.founderQuote}»</p>
          <cite>تیم {companyInfo.brandName}</cite>
        </blockquote>
      </section>

      {/* ---- Products and services ----------------------------------------- */}
      <section className={`${ui.section} ${ui.container}`} aria-labelledby="about-expertise-title">
        <div className={about.split}>
          <div>
            <p className={ui.eyebrow}>آنچه می‌سازیم</p>
            <h2 id="about-expertise-title" className={ui.sectionTitle}>
              حوزه های تخصصی و محصولات نواتیک
            </h2>
            <p className={about.splitText}>
              دو محصول آماده — ناظر برای حسابداری و مشعل برای شرکت های نفت و گاز — در کنار خدماتی
              که برای هر کسب و کار جداگانه طراحی و ساخته می شوند.
            </p>
          </div>

          {/* Products first, tagged; then every service page. Plain ruled rows. */}
          <ul className={about.links}>
            {orderedServices.map((service) => (
              <li key={service.key}>
                <Link href={service.path} className={about.linkRow}>
                  <span>{service.navLabel}</span>
                  {productKeys.includes(service.key) && <em className={about.tag}>محصول</em>}
                  <ArrowLeft className={about.linkArrow} size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---- Team ----------------------------------------------------------- */}
      <section className={`${ui.section} ${ui.container}`} aria-labelledby="about-team-title">
        <div className={about.sectionHead}>
          <div>
            <p className={ui.eyebrow}>افراد پشت سیستم‌ها</p>
            <h2 id="about-team-title" className={ui.sectionTitle}>
              تیم نواتیک
            </h2>
          </div>
          <p className={about.sectionHeadText}>
            افرادی که تحلیل، طراحی دیتابیس، توسعه و طراحی سیستم های نواتیک را انجام می دهند.
          </p>
        </div>
        <ul className={about.team}>
          {teamMembers.map((member) => (
            <li key={member.slug} id={member.slug} className={about.member}>
              <div className={about.memberMedia}>
                <Image
                  src={member.image}
                  alt={member.alt}
                  fill
                  sizes="(min-width: 900px) 380px, 90vw"
                  style={{ objectPosition: member.focus }}
                  loading="lazy"
                />
              </div>
              <div className={about.memberBody}>
                <h3 className={about.memberName}>{member.name}</h3>
                <p className={about.memberRole}>{member.role}</p>
                <p className={about.memberLinks}>
                  {member.socialLinks.instagram && (
                    <a href={member.socialLinks.instagram} target="_blank" rel="noopener noreferrer" aria-label={`اینستاگرام ${member.name}`}>اینستاگرام</a>
                  )}
                  {member.socialLinks.facebook && (
                    <a href={member.socialLinks.facebook} target="_blank" rel="noopener noreferrer" aria-label={`فیسبوک ${member.name}`}>فیسبوک</a>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ---- Portfolio + office -------------------------------------------- */}
      <section className={`${ui.section} ${ui.container}`} aria-labelledby="about-work-title">
        <h2 id="about-work-title" className={ui.sectionTitle}>
          نمونه کارها و دفتر هرات
        </h2>
        <div className={about.closing}>
          <Link href="/portfolio" className={about.closingWork}>
            <span className={about.closingCount} dir="ltr">+{DELIVERED_PROJECTS}</span>
            <h3 className={about.closingTitle}>سیستم ها و وب سایت های تحویل شده</h3>
            <p className={about.closingText}>
              شرح مشکل، راهکار و امکانات پیاده شده در هر پروژه، از سیستم لجستیک و گدام تا
              مشعل در گروپ کمپنی های فواد صدیقی.
            </p>
            <span className={about.cardLink}>
              مشاهده نمونه کارها <ArrowLeft size={15} aria-hidden="true" />
            </span>
          </Link>

          <div className={about.office}>
            <h3 className={about.officeTitle}>اطلاعات تماس</h3>
            <ul className={about.officeList}>
              <li><span className={about.officeIcon}><MapPin size={17} aria-hidden="true" /></span>{companyInfo.address}</li>
              <li>
                <span className={about.officeIcon}><Phone size={17} aria-hidden="true" /></span>
                <span>
                  <a dir="ltr" href={`tel:${companyInfo.primaryPhoneHref}`}>{companyInfo.primaryPhoneLabel}</a>
                  {" ، "}
                  <a dir="ltr" href={`tel:${companyInfo.secondaryPhoneHref}`}>{companyInfo.secondaryPhoneLabel}</a>
                </span>
              </li>
              <li><span className={about.officeIcon}><Mail size={17} aria-hidden="true" /></span><a href={`mailto:${companyInfo.email}`}>{companyInfo.email}</a></li>
              <li><span className={about.officeIcon}><Clock size={17} aria-hidden="true" /></span>{companyInfo.workHours} {companyInfo.workDays}</li>
            </ul>
            <span className={about.officeLinks}>
              <Link href="/herat" className={ui.cardMore}>دفتر نواتیک در هرات</Link>
              <Link href="/contact" className={ui.cardMore}>درخواست مشاوره</Link>
            </span>
            <p className={about.memberLinks} dir="ltr">
              <a href="https://techbehemoths.com/company/novatech-technology-solutions" target="_blank" rel="noopener" data-techbehemoths-verification>Verified on TechBehemoths</a>
            </p>
          </div>
        </div>
      </section>

      <section className={`${ui.section} ${ui.narrow}`} aria-labelledby="about-faq-title">
        <h2 id="about-faq-title" className={about.faqHeading}>پرسش های رایج درباره همکاری با نواتیک</h2>
        <div className={about.faqList}>
          {faq.map((item) => (
            <details key={item.question} className={about.faqItem}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
