import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { companyInfo } from "@/lib/site-content";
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
            {companyInfo.brandName} یک شرکت نرم‌افزاری در هرات است. از سال ۱۳۹۵ برای شرکت‌ها و
            سازمان‌های افغانستان نرم‌افزار حسابداری (ناظر)، ERP نفت و گاز (مشعل)، سیستم‌های
            مدیریتی و وب‌سایت می‌سازد.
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
