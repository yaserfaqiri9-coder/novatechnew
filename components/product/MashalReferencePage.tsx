import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import SoftwareProductPage from "./SoftwareProductPage";
import { mashalProductContent } from "@/lib/mashal-product-content";
import { relatedSoftware } from "@/lib/software-products";
import { mashalCanonicalPath, mashalEnglishPath, mashalPashtoPath, mashalIntentPages, mashalScreens, mashalCapabilityGroups } from "@/lib/mashal";
import { mashalFeatureCount, mashalFeatureGroups } from "@/lib/mashal-features";
import { mashalCaseStudy } from "@/lib/mashal-case-study";
import styles from "./SoftwareProductPage.module.css";

export default function MashalReferencePage() {
  return <SoftwareProductPage product={mashalProductContent} related={relatedSoftware(mashalCanonicalPath)} formSource="mashal-product-page">
    <section className={`${styles.section} ${styles.specialistSection}`} aria-label="جزئیات تخصصی مشعل"><div className={styles.shell}>
      <details className={styles.catalogDisclosure}>
        <summary>امکانات تخصصی و راهنماهای مشعل</summary>
        <div>
          <div className={styles.catalogIntro}><span>{mashalFeatureCount} قابلیت در {mashalFeatureGroups.length} حوزه</span><Link href="/oil-and-gas-software/features">فهرست کامل امکانات</Link><Link href="/oil-and-gas-software/database">ساختار دیتابس</Link><Link href={mashalPashtoPath} lang="ps-AF">پښتو</Link><Link href={mashalEnglishPath} lang="en-AF">English</Link></div>
          <div id="control-layer" className={styles.capabilityGroups}>{mashalCapabilityGroups.map(group => <div key={group.label}><h3>{group.label}</h3><p>{group.summary}</p><ul>{group.items.map(item => <li key={item.title}><Link href={item.href}>{item.title}</Link></li>)}</ul></div>)}</div>
          <span id="quality-control" /><span id="workforce" />
          <ul className={styles.catalogLinks}>{mashalIntentPages.map((page) => <li key={page.slug}><Link href={`${mashalCanonicalPath}/${page.slug}`}>{page.navLabel}</Link></li>)}</ul>
        </div>
      </details>
      <details id="mashal-explorer" className={styles.catalogDisclosure}>
        <summary>تصاویر واقعی محیط مشعل</summary>
        <div className={styles.screenGallery}>{mashalScreens.map(screen => <figure key={screen.key}><Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} sizes="(min-width: 1000px) 46vw, 94vw" loading="lazy" /><figcaption>{screen.caption}</figcaption></figure>)}</div>
      </details>
      <Link className={styles.proofLink} href="/portfolio/oil-and-gas-management-system">{mashalCaseStudy.fa.link}<ArrowLeft size={16} /></Link>
    </div></section>
  </SoftwareProductPage>;
}