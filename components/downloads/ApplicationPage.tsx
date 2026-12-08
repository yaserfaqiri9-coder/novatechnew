import Image from "next/image";
import Link from "next/link";
import { Download, ArrowLeft, Smartphone } from "lucide-react";
import product from "@/components/product/SoftwareProductPage.module.css";
import ui from "@/components/SitePage.module.css";
import type { DownloadApplication } from "@/lib/download-applications";
import ApplicationAccess from "./ApplicationAccess";
import styles from "./ApplicationPage.module.css";

const size = (bytes: number) => `${new Intl.NumberFormat("fa-AF", { maximumFractionDigits: 1 }).format(bytes / 1024 ** 2)} مگابایت`;
const date = (value: string) => new Intl.DateTimeFormat("fa-AF", { dateStyle: "medium", timeZone: "Asia/Kabul" }).format(new Date(`${value}T00:00:00Z`));
const channel = (app: DownloadApplication) => app.channel === "trial" ? "نسخه آزمایشی" : "نسخه نهایی";

function Facts({ app }: { app: DownloadApplication }) {
  return <dl className={styles.facts}>{[
    ["شماره نسخه", app.version], ["حجم فایل", size(app.bytes)],
    ["تاریخ انتشار", date(app.release_date)], ["سیستم عامل", "اندروید · APK"],
  ].map(([label, value]) => <div key={label}><dt className={ui.cardText}>{label}</dt><dd className={ui.cardTitle}><bdi>{value}</bdi></dd></div>)}</dl>;
}

export function ApplicationPage({ application: app }: { application: DownloadApplication }) {
  const base = `/downloads/${app.slug}`;
  return <article className={`${ui.page} ${product.page}`} data-header-offset data-application-page={app.slug}>
    <section className={product.heroWrap}><div className={`${product.shell} ${product.hero}`}>
      <div className={product.heroCopy}>
        <p className={product.eyebrow}><i className={product.live} aria-hidden="true" />{channel(app)}</p>
        <h1>{app.name}</h1>
        {app.description && <p className={`${product.sub} ${styles.description}`}>{app.description}</p>}
        <div className={product.btns}>
          {app.unlocked ? <a className={product.btn} href={`${base}/file`}><Download size={18} aria-hidden="true" />دانلود اپلیکیشن</a> : <ApplicationAccess slug={app.slug} />}
        </div>
        <p className={product.sub}>اندروید · نسخه <bdi>{app.version}</bdi> · {size(app.bytes)}</p>
      </div>
      <div className={ui.card}>
        {app.logo && app.unlocked && <div className={styles.logoPanel}><Image className={styles.logo} src={`${base}/logo`} alt={`لوگوی ${app.name}`} width={112} height={112} unoptimized /></div>}
        <h2 className={ui.cardTitle}>مشخصات اپلیکیشن</h2><Facts app={app} />
      </div>
    </div></section>
    <section className={`${ui.page} ${styles.content}`}><div className={`${product.shell} ${styles.info}`}>
      <div className={ui.card}><h2 className={ui.cardTitle}>نصب در اندروید</h2><p className={ui.cardText}>فایل APK را دریافت و باز کنید. اگر اندروید درخواست کرد، نصب از این منبع را برای مرورگر یا مدیر فایل فعال کنید؛ سپس «نصب» را بزنید. پس از نصب می‌توانید این مجوز را غیرفعال کنید.</p></div>
      <div className={ui.card}><h2 className={ui.cardTitle}>اطلاعات فایل</h2><p className={ui.cardText}>{channel(app)} · نسخه <bdi>{app.version}</bdi></p><details><summary className={ui.cardText}>اثر انگشت فایل (SHA-256)</summary><p className={styles.hash}><code>{app.sha256}</code></p></details></div>
    </div></section>
  </article>;
}

export function DownloadsIndex({ applications }: { applications: DownloadApplication[] }) {
  return <article className={`${ui.page} ${product.page}`} data-header-offset data-applications-catalogue>
    <section className={product.heroWrap}><div className={`${product.shell} ${product.hero} ${styles.catalogueHero}`}><div className={`${product.heroCopy} ${styles.catalogueCopy}`}>
      <p className={product.eyebrow}><i className={product.live} aria-hidden="true" />اپلیکیشن‌های نواتیک</p>
      <h1>اپلیکیشن‌ها و دانلود</h1><p className={product.sub}>معرفی و دریافت نسخه منتشرشده اپلیکیشن‌ها؛ مشخصات هر اپلیکیشن و فایل نصب در یک صفحه.</p>
    </div></div></section>
    <section className={`${ui.page} ${styles.content}`}><div className={product.shell}>
      {applications.length ? <div className={styles.cards}>{applications.map(app => <article className={ui.card} key={app.slug}>
        {app.logo && <Image className={styles.logo} src={`/downloads/${app.slug}/logo`} alt={`لوگوی ${app.name}`} width={72} height={72} unoptimized />}
        <p className={ui.cardText}>{channel(app)}</p><h2 className={ui.cardTitle}><Link href={`/downloads/${app.slug}`}>{app.name}</Link></h2>
        {app.description && <p className={ui.cardText}>{app.description}</p>}<p className={ui.cardText}>نسخه <bdi>{app.version}</bdi> · {size(app.bytes)}</p>
        <div className={product.btns}><a className={product.btn} href={`/downloads/${app.slug}/file`}><Download size={17} aria-hidden="true" />دانلود اپلیکیشن</a><Link className={product.btnLine} href={`/downloads/${app.slug}`}>معرفی اپلیکیشن<ArrowLeft size={16} aria-hidden="true" /></Link></div>
      </article>)}</div> : <div className={ui.card}><Smartphone size={28} aria-hidden="true" /><h2 className={ui.cardTitle}>هنوز اپلیکیشنی برای دریافت عمومی منتشر نشده است.</h2><p className={ui.cardText}>اپلیکیشن‌ها پس از انتشار در این بخش قرار می‌گیرند.</p></div>}
    </div></section>
  </article>;
}
