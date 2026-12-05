import Image from "next/image";
import Link from "next/link";
import { featuredLaunches } from "@/lib/successful-launches";
import styles from "./Launches.module.css";

export default function HomeLaunches() {
  return <section className={`${styles.home} defer-render`} aria-labelledby="successful-launches-heading" dir="rtl">
    <div className={styles.inner}>
      <div className={styles.sectionHeader}>
        <div>
          <span className={styles.eyebrow}>از طراحی تا راه‌اندازی</span>
          <h2 id="successful-launches-heading">راه‌اندازی‌های موفق</h2>
          <p>بخشی از سیستم‌هایی که برای مشتریان خود ساخته و راه‌اندازی کرده‌ایم.</p>
        </div>
        <Link href="/successful-launches" className={styles.allLink}>مشاهده همه راه‌اندازی‌ها ←</Link>
      </div>
      <div className={styles.homeGrid}>
        {featuredLaunches.map((launch) => {
          const poster = launch.posters[0];
          return <Link key={launch.slug} href={`/successful-launches#${launch.slug}`} className={styles.homeCard}>
            <div className={styles.homeImage}>
              <Image src={poster.thumb} width={poster.thumbWidth} height={poster.thumbHeight} alt={poster.alt} loading="lazy" unoptimized />
            </div>
            <div className={styles.homeCardBody}>
              <span className={styles.sector}>{launch.sector}</span>
              <h3>{launch.client}</h3>
              <span className={styles.textLink}>مشاهده راه‌اندازی ←</span>
            </div>
          </Link>;
        })}
      </div>
    </div>
  </section>;
}
