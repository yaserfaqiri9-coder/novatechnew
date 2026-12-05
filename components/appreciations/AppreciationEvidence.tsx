import Link from "next/link";
import type { ClientAppreciation } from "@/lib/client-appreciations";
import CertificateImage from "./CertificateImage";
import styles from "./Appreciations.module.css";
import launchStyles from "@/components/launches/Launches.module.css";

export default function AppreciationEvidence({ document }: { document: ClientAppreciation }) {
  return <section id="client-appreciation" className={`${launchStyles.card} ${styles.launchEvidence}`} aria-labelledby={`evidence-${document.id}`} dir="rtl">
    <div className={launchStyles.posterLink}><CertificateImage document={document} appearance="launch" /></div>
    <div className={launchStyles.cardBody}>
    <span className={launchStyles.sector}>تقدیرنامه مشتری</span>
    <h2 id={`evidence-${document.id}`}>{document.issuerName}</h2>
    <p>{document.subject}</p>
    {document.issuedDate && <p>تاریخ درج‌شده در سند: <time dateTime={document.issuedDate} dir="ltr">{document.issuedDateLabel}</time></p>}
    <figure className={styles.launchQuote}><blockquote><p>«{document.exactQuote}»</p></blockquote><figcaption>{document.attribution}</figcaption></figure>
    <div className={styles.launchTranscription}>
      <h3>بازنویسی بخش خوانای سند</h3>
      <p className={styles.note}>این بازنویسی جزئی است؛ مهر، امضا و بخش‌های بازنویسی‌نشده را در عکس اصلی ببینید. فاصله‌گذاری فارسی برای خوانایی یکسان شده است. متن زیر از سند نقل شده؛ توضیح همکاری در بالای صفحه، خلاصه نواتیک است.</p>
      {document.transcription.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>
    <div className={styles.actions}>
      <a href={document.originalImage} className={launchStyles.textLink}>مشاهده اصل تقدیرنامه ↗</a>
      <Link href="/client-appreciations" className={launchStyles.textLink}>همه تقدیرنامه‌های مشتریان ←</Link>
    </div>
    </div>
  </section>;
}
