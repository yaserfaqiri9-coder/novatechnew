import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import CertificateImage from "@/components/appreciations/CertificateImage";
import { clientAppreciations, appreciationUrl } from "@/lib/client-appreciations";
import { appreciationImageSchema } from "@/lib/appreciation-schema";
import { buildMetadata } from "@/lib/metadata";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo";
import { siteUrl } from "@/lib/site-content";
import styles from "@/components/appreciations/Appreciations.module.css";
import launchStyles from "@/components/launches/Launches.module.css";

const path = "/client-appreciations";
const title = "تقدیرنامه‌های مشتریان نواتیک";
const description = "چهار سند قدردانی مشتریان از همکاری با نواتیک؛ تصاویر اصلی، بخش‌های خوانای متن و ارتباط اسناد با پروژه‌های تأییدشده.";
export const metadata = buildMetadata({ title, description, path });

export default function ClientAppreciationsPage() {
  return <>
    <JsonLd data={graph(
      { ...webPageSchema({ path, name: title, description }), "@type": "CollectionPage", mainEntity: { "@id": `${siteUrl}${path}#documents` } },
      { "@type": "ItemList", "@id": `${siteUrl}${path}#documents`, numberOfItems: clientAppreciations.length,
        itemListElement: clientAppreciations.map((document, index) => ({
          "@type": "ListItem", position: index + 1, name: document.issuerName,
          url: `${siteUrl}${appreciationUrl(document)}`,
        })),
      },
      ...clientAppreciations.map(appreciationImageSchema),
      breadcrumbSchema([{ name: "صفحه اصلی", path: "/" }, { name: "تقدیرنامه‌های مشتریان", path }]),
    )} />
    <div className={launchStyles.page} dir="rtl"><div className={launchStyles.inner}>
      <nav className={launchStyles.breadcrumb} aria-label="مسیر صفحه"><Link href="/">صفحه اصلی</Link><span aria-hidden="true">/</span><span aria-current="page">تقدیرنامه‌های مشتریان</span></nav>
      <header className={launchStyles.pageHeader}><span className={launchStyles.eyebrow}>اسناد همکاری مشتریان</span><h1>تقدیرنامه‌های مشتریان</h1><p>{description}</p><p className={styles.note}>این اسناد بیان قدردانی صادرکنندگان از همکاری‌های مشخص هستند. نقل‌قول‌ها از متن سند و توضیحات همکاری، خلاصه نواتیک‌اند.</p></header>
      <div className={launchStyles.gallery}>
        {clientAppreciations.map((document) => <article key={document.id} id={document.id} className={launchStyles.card}>
          <div className={launchStyles.posterLink}><CertificateImage document={document} appearance="launch" /></div>
          <div className={launchStyles.cardBody}>
          <span className={launchStyles.sector}>تقدیرنامه مشتری</span>
          <h2>{document.issuerName}</h2><p>{document.subject}</p>
          <figure className={styles.launchQuote}><blockquote><p>«{document.exactQuote}»</p></blockquote><figcaption>{document.attribution}</figcaption></figure>
          {document.issuedDate && <p className={styles.note}>تاریخ سند: <time dateTime={document.issuedDate} dir="ltr">{document.issuedDateLabel}</time></p>}
          <div className={styles.actions}><Link className={launchStyles.textLink} href={appreciationUrl(document)}>متن خوانا و جزئیات ←</Link><a className={launchStyles.textLink} href={document.originalImage}>مشاهده اصل تقدیرنامه ↗</a>{document.projectUrl && <Link className={launchStyles.textLink} href={document.projectUrl}>مشاهده پروژه ←</Link>}</div>
          </div>
        </article>)}
      </div>
    </div></div>
  </>;
}
