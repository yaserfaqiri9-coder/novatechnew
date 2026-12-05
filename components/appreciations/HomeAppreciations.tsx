import Link from "next/link";
import { clientAppreciations } from "@/lib/client-appreciations";
import FeaturedAppreciations from "./FeaturedAppreciations";
import styles from "./Appreciations.module.css";
import portfolioStyles from "@/components/HomePortfolioShowcase.module.css";
import cardStyles from "@/components/portfolio/Detail.module.css";
import HeroWave from "@/components/HeroWave";

export default function HomeAppreciations() {
  return <section className={`${cardStyles.page} ${portfolioStyles.section} ${styles.portfolioHome} defer-render`} aria-labelledby="client-appreciations-heading" dir="rtl">
    <HeroWave palette="legacy" className={portfolioStyles.waveTop} background="#050033" />
    <div className={`${portfolioStyles.surface} ${styles.portfolioSurface} brand-gloss`}>
    <div className={portfolioStyles.inner}>
      <header className={portfolioStyles.header}>
        <div>
          <p className={portfolioStyles.eyebrow}>تقدیرنامه‌های مشتریان</p>
          <h2 id="client-appreciations-heading">اعتماد مشتریان، به روایت اسناد</h2>
          <p className={portfolioStyles.description}>بخشی از قدردانی مشتریان از همکاری با نواتیک</p>
        </div>
        <Link className={styles.portfolioAllLink} href="/client-appreciations">همه تقدیرنامه‌ها <span aria-hidden="true">←</span></Link>
      </header>
      <FeaturedAppreciations documents={clientAppreciations} />
    </div>
    <HeroWave palette="legacy" className={portfolioStyles.waveBottom} background="#ffffff" />
    </div>
  </section>;
}
