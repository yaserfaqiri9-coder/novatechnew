import Link from "next/link";
import LaunchGallery from "@/components/launches/LaunchGallery";
import JsonLd from "@/components/JsonLd";
import { successfulLaunches } from "@/lib/successful-launches";
import { buildMetadata } from "@/lib/metadata";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo";
import { siteUrl } from "@/lib/site-content";
import styles from "@/components/launches/Launches.module.css";

const title = "راه‌اندازی‌های موفق سیستم‌های اختصاصی";
const description = "پوسترهای راه‌اندازی موفق سیستم‌های نواتیک برای مشتریان؛ از بیمارستان چشم الشفا و شرکت بلال یوسف نظری تا گروپ صدیقی، وصال تراول و مؤسسه واسا.";
const path = "/successful-launches";
const breadcrumbs = [{ name: "صفحه اصلی", path: "/" }, { name: "راه‌اندازی‌های موفق", path }];

export const metadata = buildMetadata({ title, description, path });

export default function SuccessfulLaunchesPage() {
  return <>
    <JsonLd data={graph(
      { ...webPageSchema({ path, name: title, description }), "@type": "ImageGallery",
        mainEntity: successfulLaunches.flatMap((launch) => launch.posters.map((poster) => ({
          "@type": "ImageObject", name: poster.alt, caption: launch.summary,
          contentUrl: `${siteUrl}${poster.src}`, thumbnailUrl: `${siteUrl}${poster.thumb}`,
          width: poster.width, height: poster.height, inLanguage: "fa-AF",
        }))),
      },
      breadcrumbSchema(breadcrumbs),
    )} />
    <div className={styles.page} dir="rtl">
      <div className={styles.inner}>
        <nav aria-label="مسیر صفحه" className={styles.breadcrumb}>
          <Link href="/">صفحه اصلی</Link><span aria-hidden="true">/</span>
          <span aria-current="page">راه‌اندازی‌های موفق</span>
        </nav>
        <header className={styles.pageHeader}>
          <span className={styles.eyebrow}>از طراحی تا راه‌اندازی</span>
          <h1>راه‌اندازی‌های موفق</h1>
          <p>پوسترهای معرفی راه‌اندازی سیستم‌های نواتیک برای مشتریان؛ از مدیریت شفاخانه و مراکز تشخیصیه تا تولید، تجارت و خدمات. برای دیدن هر پوستر در اندازه بزرگ، روی آن بزنید.</p>
          <Link href="/portfolio" className={styles.textLink}>بررسی نمونه‌کارها و معرفی پروژه‌ها ←</Link>
        </header>
        <LaunchGallery launches={successfulLaunches} />
      </div>
    </div>
  </>;
}
