import { contentModified } from "@/lib/content-dates";
import Image from "next/image";
import Link from "next/link";
import type { ClientProfile as Profile } from "@/lib/client-profiles";
import { clientProfiles } from "@/lib/client-profiles";
import { successfulLaunches } from "@/lib/successful-launches";
import { serviceByKey } from "@/lib/services";
import styles from "./ClientProfile.module.css";
import { clientAppreciations } from "@/lib/client-appreciations";
import AppreciationEvidence from "@/components/appreciations/AppreciationEvidence";
import JsonLd from "@/components/JsonLd";
import { appreciationImageSchema } from "@/lib/appreciation-schema";
import { graph } from "@/lib/seo";
import ProductScreenshots from "@/components/product/ProductScreenshots";

export default function ClientProfile({ profile }: { profile: Profile }) {
  const launch = successfulLaunches.find((item) => item.slug === profile.slug);
  const appreciation = clientAppreciations.find((item) => item.projectUrl === `/portfolio/${profile.slug}`);
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <nav className={styles.breadcrumbs} aria-label="مسیر صفحه">
          <Link href="/">صفحه اصلی</Link><span aria-hidden="true">/</span>
          <Link href="/portfolio">نمونه‌کارها</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{profile.title}</span>
        </nav>
        <section className={styles.hero} aria-labelledby="client-profile-title">
          <div className={styles.artwork}>
            <Image src={profile.logo} alt={`لوگوی ${profile.title}`} width={profile.logoWidth} height={profile.logoHeight} unoptimized />
          </div>
          <div>
            <p className={styles.eyebrow}>مجموعه‌هایی که به نواتیک اعتماد کرده‌اند</p>
            <h1 id="client-profile-title">{profile.title}</h1>
            <p className={styles.description}>{profile.summary}</p>
            <dl className={styles.facts}>
              <div><dt>حوزه فعالیت</dt><dd>{profile.industry}</dd></div>
              <div><dt>خدمت ارائه‌شده</dt><dd>طراحی و ساخت نرم‌افزار اختصاصی</dd></div>
            </dl>
            <Link className={styles.action} href="/contact">گفت‌وگو درباره پروژه شما <span aria-hidden="true">←</span></Link>
          </div>
        </section>
        <ProductScreenshots slug={profile.slug} />
        {([
          ["چالش‌های ثبت‌شده پیش از پروژه", profile.problem],
          ["راهکار اجراشده", profile.solution],
          ["قابلیت‌های ثبت‌شده", profile.capabilities],
          ["نتیجهٔ مستند پروژه", profile.outcome],
        ] as const).map(([heading, paragraphs], index) => <section key={heading} className={styles.related} aria-labelledby={`project-section-${index}`}>
          <h2 id={`project-section-${index}`}>{heading}</h2>
          {paragraphs.map((text) => <p key={text} className={styles.description}>{text}</p>)}
        </section>)}
        <section className={styles.related} aria-labelledby="project-evidence-title">
          <h2 id="project-evidence-title">مستندات این پروژه</h2>
          <p className={styles.description}>{profile.evidenceNote}</p>
          <p>تاریخ آخرین بازبینی: <time dateTime={contentModified[`/portfolio/${profile.slug}`]}>{contentModified[`/portfolio/${profile.slug}`]}</time></p>
          {profile.websiteUrl && <a className={styles.back} href={profile.websiteUrl} target="_blank" rel="noopener noreferrer">وب‌سایت رسمی {profile.title} ↗</a>}
        </section>
        <section className={styles.related} aria-labelledby="project-services-title">
          <h2 id="project-services-title">خدمات مرتبط با این پروژه</h2>
          <div className={styles.cards}>{profile.services.map((key) => {
            const service = serviceByKey[key];
            return <Link key={key} href={service.path} className={styles.card}><div><h3>{service.navLabel}</h3><p>{service.teaser}</p></div><span aria-hidden="true">←</span></Link>;
          })}</div>
        </section>
        {launch && <section className={styles.delivery} aria-labelledby="client-launch-title">
          <Link href={`/successful-launches#${launch.slug}`} className={styles.posterLink}>
            <Image src={launch.posters[0].thumb} alt={launch.posters[0].alt} width={480} height={600} unoptimized loading="lazy" />
          </Link>
          <div>
            <p className={styles.eyebrow}>از طراحی تا راه‌اندازی</p>
            <h2 id="client-launch-title">راه‌اندازی موفق سیستم</h2>
            <p className={styles.description}>{launch.summary}</p>
            <Link className={styles.back} href={`/successful-launches#${launch.slug}`}>مشاهده پوستر راه‌اندازی ←</Link>
          </div>
        </section>}
        {appreciation && <>
          <JsonLd data={graph(appreciationImageSchema(appreciation))} />
          <AppreciationEvidence document={appreciation} />
        </>}
        <section className={styles.related} aria-labelledby="other-clients-title">
          <h2 id="other-clients-title">دیگر مشتریان نواتیک</h2>
          <div className={styles.cards}>
            {clientProfiles.filter((item) => item.slug !== profile.slug).map((item) => (
              <Link key={item.slug} href={`/portfolio/${item.slug}`} className={styles.card}>
                <Image src={item.logo} alt="" width={item.logoWidth} height={item.logoHeight} unoptimized />
                <div><h3>{item.title}</h3><p>{item.industry}</p></div>
                <span aria-hidden="true">←</span>
              </Link>
            ))}
          </div>
          <Link className={styles.back} href="/portfolio">مشاهده همه نمونه‌کارها ←</Link>
        </section>
      </div>
    </div>
  );
}
