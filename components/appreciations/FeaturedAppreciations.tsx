import Link from "next/link";
import type { CSSProperties } from "react";
import { appreciationUrl, type ClientAppreciation } from "@/lib/client-appreciations";
import CertificateImage from "./CertificateImage";
import styles from "./Appreciations.module.css";
import cardStyles from "@/components/portfolio/Detail.module.css";
import TabShape from "@/components/portfolio/TabShape";
import portfolioSource from "@/lib/portfolio-data.json";

// Reuse visual colors only; these choices do not imply a project association.
const cardPalette = portfolioSource.filter((item) => item.kind === "software" && !item.hideOnHome).map((item) => item.cardColor);

export default function FeaturedAppreciations({ documents }: { documents: ClientAppreciation[] }) {
  return <>
    <ul className={styles.portfolioCards} aria-label="تقدیرنامه‌های مشتریان">
      {documents.map((item, index) => <li key={item.id} className={styles.portfolioSlide} style={{ "--c": cardPalette[index % cardPalette.length] ?? "#0b5a4f" } as CSSProperties}>
        <article className={`${cardStyles.tallCard} ${styles.documentCard}`}>
          <div className={styles.documentPhoto}><CertificateImage document={item} /></div>
          <h3 className={styles.documentTitle}><Link href={appreciationUrl(item)}>{item.issuerName}</Link></h3>
          <div className={styles.documentLinks}><a href={item.originalImage}>مشاهده اصل سند ↗</a>{item.projectUrl && <Link href={item.projectUrl}>مشاهده پروژه ←</Link>}</div>
        </article>
        <span className={styles.documentTab} aria-hidden="true"><TabShape w={170} h={25} flank={34} direction="down" /><span>تقدیرنامه مشتری</span></span>
      </li>)}
    </ul>
  </>;
}
