import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { companyHistory, companyInfo } from "@/lib/site-content";
import styles from "./HomeAbout.module.css";

/**
 * One quiet statement between the client logos and the showcase.
 *
 * Everything the previous version carried — the portrait, the three
 * principles, the quote and the extra links — now lives on /about, where a
 * reader who wants the story can find it. What stays here is the sentence an
 * answer engine needs when it is asked who Novatech is: who, where, since when,
 * what it builds, and the two named products. It is server-rendered text, not
 * an image, so it is readable without JavaScript.
 */
export default function HomeAbout() {
  return (
    <section className={styles.section} aria-labelledby="home-about-title">
      <div className={styles.container}>
        <h2 id="home-about-title" className={styles.title}>
          نرم‌افزاری از هرات،{" "}
          <span className={styles.light}>برای کسب‌وکارهای افغانستان</span>
        </h2>
        <div className={styles.copy}>
          <p className={styles.text}>
            {companyInfo.brandName}، {companyInfo.nameFa}، در هرات فعالیت می‌کند. فعالیت اولیه در سال {companyHistory.activityStarted}
            آغاز شد؛ پروژه‌های تجارتی اختصاصی از {companyHistory.commercialProjectsStarted} شروع شدند و تیم محصول در {companyHistory.productTeamFormed} شکل گرفت.
            امروز نواتیک نرم‌افزار اختصاصی، سیستم‌های تجارتی و ویب‌سایت می‌سازد و محصولات ناظر و مشعل را نیز عرضه می‌کند.
          </p>
          <Link href="/about" className={styles.action}>
            درباره نواتیک
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
