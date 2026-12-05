import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import { Clock3 } from "lucide-react";
import { companyInfo } from "@/lib/site-content";
import FooterMenu from "./FooterMenu";
import FooterWave from "./FooterWave";
import styles from "./Footer.module.css";

const groupsFa = [
  { title: "خدمات نواتیک", links: [
    { href: "/web-design", label: "طراحی وب‌سایت" },
    { href: "/software-solutions", label: "نرم‌افزار اختصاصی" },
    { href: "/database-solutions", label: "طراحی و توسعه دیتابیس" },
    { href: "/business-systems", label: "سیستم‌های مدیریت کسب‌وکار" },
    { href: "/erp", label: "نرم‌افزار ERP" },
    { href: "/graphic-design", label: "طراحی گرافیک" },
  ] },
  { title: "دسترسی آسان", links: [
    { href: "/blog", label: "مقالات و راهنماها" },
    { href: "/contact", label: "تماس با ما" },
    { href: "/about", label: "درباره نواتیک" },
    { href: "/portfolio", label: "نمونه‌کارها" },
  ] },
  { title: "محصولات نواتیک", links: [
    { href: "/oil-and-gas-software", label: "مشعل؛ ERP نفت و گاز" },
    { href: "/oil-and-gas-software/features", label: "امکانات مشعل" },
    { href: "/accounting-software", label: "ناظر؛ حسابداری و مدیریت مالی" },
    { href: "/portfolio/logistics-management-system", label: "نرم‌افزار کارگو و لجستیک" },
    { href: "/portfolio/supermarket-management-system", label: "نرم‌افزار سوپرمارکت" },
    { href: "/portfolio/restaurant-pos", label: "نرم‌افزار رستورانت" },
    { href: "/portfolio/attendance-system", label: "سیستم حضور و غیاب" },
  ] },
];

const groupsEn = [
  { title: "Services", links: [
    { href: "/en/website-design-afghanistan", label: "Website design and development" },
    { href: "/en/software-development-afghanistan", label: "Custom software development" },
    { href: "/en/custom-database-development-afghanistan", label: "Database design and development" },
    { href: "/en/erp-accounting-software-afghanistan", label: "Business systems and ERP" },
    { href: "/graphic-design", label: "Graphic design (Dari page)" },
  ] },
  { title: "Explore", links: [
    { href: "/blog", label: "Articles (Dari)" },
    { href: "/contact", label: "Contact (Dari)" },
    { href: "/en", label: "About Novatech" },
    { href: "/en/case-studies", label: "Case studies" },
  ] },
  { title: "Products", links: [
    { href: "/en/oil-and-gas-erp-afghanistan", label: "Mashal oil and gas ERP" },
    { href: "/accounting-software", label: "Nazer accounting (Dari page)" },
    { href: "/portfolio/logistics-management-system", label: "Cargo and logistics (Dari page)" },
    { href: "/portfolio/supermarket-management-system", label: "Supermarket system (Dari page)" },
    { href: "/portfolio/restaurant-pos", label: "Restaurant system (Dari page)" },
  ] },
];

export default function Footer({ language = "fa-AF" }: { language?: "fa-AF" | "en-AF" | "ps-AF" }) {
  const english = language === "en-AF";
  const groups = english ? groupsEn : groupsFa;
  const home = english ? "/en" : "/";
  const address = english ? "Almas Sharq Commercial Complex, 6th Floor, Herat, Afghanistan" : companyInfo.address;
  return (
    <footer className={styles.root} aria-label={english ? "Novatech footer" : "پاورقی نواتیک"} lang={language}>
      <FooterWave />
      <IntentLink href={home} className={styles.medallion} data-footer-motion="" aria-label={english ? "Novatech home" : "صفحه اصلی نواتیک"}>
        <Image src="/images/footer/novatech-medallion-v3.svg" alt="" width={430} height={235} unoptimized />
      </IntentLink>
      <div className={styles.sheet}>
        <div className={styles.shell}>
          <div className={styles.signature} data-footer-motion="">
            <IntentLink href={home} aria-label={english ? companyInfo.nameEn : "شرکت خدمات تکنالوژی نواتیک"}>
              <Image src="/images/footer/novatech-logo-horizontal.webp" alt={english ? companyInfo.nameEn : "نواتیک؛ شرکت خدمات نرم‌افزار و تکنالوژی"} width={900} height={282} sizes="(max-width: 799px) 126px, 230px" />
            </IntentLink>
          </div>
          <div className={styles.main}>
            <div className={styles.about} data-footer-motion="">
              <p className={styles.description}>
                {english
                  ? "Novatech Technology Solutions is a software and technology services company based in Herat, Afghanistan. It works on custom software, database design, ERP and accounting systems, business websites and graphic design, with project-specific analysis, deployment, training and support."
                  : "نواتیک، شرکت خدمات تکنالوژی و نرم‌افزاری مستقر در هرات، افغانستان است که در زمینه طراحی وب‌سایت، توسعه نرم‌افزارهای اختصاصی، سیستم‌های مدیریتی، طراحی گرافیک، ثبت دامنه و هاستینگ فعالیت دارد و خدمات تحلیل، تطبیق، آموزش و پشتیبانی را برای شرکت‌ها و تجارت‌های افغانستان ارائه می‌کند."}
              </p>
              <div className={styles.info}>
                <div className={styles.socials}>
                  <a href={companyInfo.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={english ? "Novatech on Instagram" : "اینستاگرام نواتیک"}><span className={`${styles.icon} ${styles.instagram}`} aria-hidden="true" /></a>
                  <a href={`mailto:${companyInfo.email}`} aria-label={english ? "Email Novatech" : "ایمیل نواتیک"}><span className={`${styles.icon} ${styles.mail}`} aria-hidden="true" /></a>
                  <a href={`tel:${companyInfo.secondaryPhoneHref}`} aria-label={english ? `Call ${companyInfo.secondaryPhoneLabel}` : `تماس با ${companyInfo.secondaryPhoneLabel}`}><span className={`${styles.icon} ${styles.telephone}`} aria-hidden="true" /></a>
                  <a href={companyInfo.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={english ? "Novatech on WhatsApp" : "واتس‌اپ نواتیک"}><span className={`${styles.icon} ${styles.whatsapp}`} aria-hidden="true" /></a>
                </div>
              </div>
            </div>
            {groups.map(group => (
              <FooterMenu title={group.title} key={group.title}>
                <ul>{group.links.map(item => <li key={item.href}><IntentLink href={item.href}>{item.label}</IntentLink></li>)}</ul>
              </FooterMenu>
            ))}
            <div className={styles.contact} data-footer-motion="">
              <h3 className={styles.contactHeading}>{english ? "Contact" : "راه‌های ارتباطی"}</h3>
              <address className={styles.contactList}>
                <IntentLink href={english ? "/en" : "/herat"}><span className={`${styles.contactIcon} ${styles.icon} ${styles.location}`} aria-hidden="true" /><span>{address}</span></IntentLink>
                <a href={`mailto:${companyInfo.email}`}><span className={`${styles.contactIcon} ${styles.icon} ${styles.mail}`} aria-hidden="true" /><span dir="ltr">{companyInfo.email}</span></a>
                <span className={styles.phoneRow}><span className={`${styles.contactIcon} ${styles.icon} ${styles.telephone}`} aria-hidden="true" /><span dir="ltr"><a href={`tel:${companyInfo.primaryPhoneHref}`}>{companyInfo.primaryPhoneLabel}</a> - <a href={`tel:${companyInfo.secondaryPhoneHref}`}>{companyInfo.secondaryPhoneLabel}</a></span></span>
                <span className={styles.hours}><Clock3 className={styles.contactIcon} aria-hidden="true" strokeWidth={1.5} /><span>{english ? "Saturday–Thursday, 8:30 AM–9:00 PM (Kabul time)" : companyInfo.workHours}</span></span>
              </address>
            </div>
          </div>
        </div>
        {/* Carries the sheet down to the bottom wave on the left, where the
            product logos used to sit, so the footer does not end on a straight cut. */}
        <div className={styles.tail} aria-hidden="true" />
        <div className={`${styles.shell} ${styles.copyrightShell}`}>
          <div className={styles.copyright} data-footer-motion=""><p>{english ? `© ${companyInfo.nameEn}. All rights reserved.` : `© کلیه حقوق مادی و معنوی این وب‌سایت برای ${companyInfo.nameFa} محفوظ است.`} <IntentLink href="/privacy">{english ? "Privacy policy (Dari)" : "پالیسی محرمیت"}</IntentLink></p></div>
        </div>
      </div>
      <picture className={styles.bottomWave} data-footer-motion="">
        <source media="(max-width: 799px)" srcSet="/images/footer/footer--bottom-wave-mobile.svg" />
        {/* Exact vector paths captured from the reference, served locally. */}
        <img src="/images/footer/footer--bottom-wave-desktop.svg" alt="" loading="lazy" width={864} height={575} />
      </picture>
    </footer>
  );
}
