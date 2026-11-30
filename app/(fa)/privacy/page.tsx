import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ui from "@/components/SitePage.module.css";
import { breadcrumbSchema, graph } from "@/lib/seo";
import { buildMetadata } from "@/lib/metadata";
import { companyInfo } from "@/lib/site-content";

export const metadata = buildMetadata({ title: "پالیسی محرمیت", description: "نحوه استفاده نواتیک از معلومات فرم تماس و درخواست دمو، ارسال پیام در واتس‌اپ و راه ارتباط برای پیگیری معلومات شما.", path: "/privacy" });

export default function PrivacyPage() {
  return <div className={ui.page}>
    <JsonLd data={graph(breadcrumbSchema([{ name: "صفحه اصلی", path: "/" }, { name: "پالیسی محرمیت", path: "/privacy" }]))} />
    <article className={`${ui.narrow} ${ui.hero}`}>
      <p className={ui.eyebrow}>محرمیت</p>
      <h1 className={ui.title}>پالیسی محرمیت نواتیک</h1>
      <div className={ui.prose}>
        <h2>معلومات فرم‌ها</h2>
        <p>فرم تماس و دمو نام و شماره تماس شما را می‌گیرد. بسته به فرم، نام شرکت، نوع فعالیت و توضیح نیاز شما نیز گرفته می‌شود. این معلومات برای پاسخ‌دادن، هماهنگی دمو و بررسی درخواست شما استفاده می‌شود. معلومات محرمانه شرکت، رمز یا اسناد مالی را در فرم نفرستید.</p>
        <h2>ارسال و پیگیری درخواست</h2>
        <p>در صورت فعال‌بودن اتصال ارسال، معلومات فرم به مقصد دریافت درخواست‌های شرکت فرستاده می‌شود. اگر ارسال مستقیم فعال نباشد، سایت پیام واتس‌اپ را آماده می‌کند؛ درخواست زمانی به واتس‌اپ شرکت می‌رسد که شما پیام را ارسال کنید. بازکردن واتس‌اپ، معلومات درج‌شده در پیام را در اختیار آن خدمت نیز قرار می‌دهد.</p>
        <h2>راپورهای تخنیکی</h2>
        <p>وب‌سرور و خدمات تحویل سایت ممکن است معلومات تخنیکی درخواست، مانند آدرس IP، مسیر صفحه و زمان مراجعه را برای کارکرد و عیب‌یابی ثبت کنند. کد فرم نام، شماره تماس و متن درخواست را در log برنامه ثبت نمی‌کند. مدت نگهداری معلومات دریافت‌شده در شرکت در این صفحه تعیین نشده است؛ برای جزئیات با ما تماس بگیرید.</p>
        <h2>تماس درباره معلومات شما</h2>
        <p>برای پرسش یا درخواست بررسی، اصلاح یا حذف معلوماتی که فرستاده‌اید، به <a href={`mailto:${companyInfo.email}`} dir="ltr">{companyInfo.email}</a> پیام بدهید یا با <a href={`tel:${companyInfo.primaryPhoneHref}`} dir="ltr">{companyInfo.primaryPhoneLabel}</a> تماس بگیرید.</p>
      </div>
      <div className={ui.actions}>
        <Link href="/contact" className={ui.btnSecondary}>تماس با نواتیک <ArrowLeft size={16} aria-hidden="true" /></Link>
      </div>
    </article>
  </div>;
}
