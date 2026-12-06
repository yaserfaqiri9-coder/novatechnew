import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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
          طراحی نرم‌افزار و دیتابیس{" "}
          <span className={styles.light}>اختصاصی در هرات</span>
        </h2>
        <div className={styles.copy}>
          <p className={styles.text}>
            برای کسب‌وکارهای هرات و سراسر افغانستان، سیستم‌هایی می‌سازیم که فروش، حسابداری و گدام را یک‌جا مدیریت کنند. از طراحی تا آموزش و پشتیبانی، کنار تیم‌تان هستیم.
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
