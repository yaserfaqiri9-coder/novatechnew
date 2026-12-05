import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import "@/app/legacy-base.css";
import "@/app/globals.css";
import { companyInfo } from "@/lib/site-content";

/**
 * The 404 for a URL that matches no route at all (a typo, an old link, a
 * crawler probing for files). The site has no root layout — every page lives in
 * a route group — so `app/(fa)/not-found.tsx` only catches `notFound()` thrown
 * *inside* those routes. Next was answering everything else with its built-in
 * English page ("404: This page could not be found"), which is what the live
 * site still showed.
 *
 * This file renders outside the layout tree, so it owns the whole document,
 * including the styles and the two font links the header would have loaded.
 * `experimental.globalNotFound` in next.config.ts turns it on; the response
 * carries a real 404 status.
 */

export const metadata: Metadata = {
  title: `صفحه پیدا نشد | ${companyInfo.brandName}`,
  description: `این صفحه در ${companyInfo.websiteLabel} وجود ندارد. از صفحه اصلی، خدمات یا صفحه تماس ادامه دهید.`,
  robots: { index: false, follow: false },
};

const suggestions = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/software-solutions", label: "نرم‌افزار و دیتابیس" },
  { href: "/accounting-software", label: "نرم‌افزار حسابداری" },
  { href: "/web-design", label: "طراحی سایت" },
  { href: "/portfolio", label: "نمونه‌کارها" },
  { href: "/contact", label: "تماس با ما" },
];

export default function GlobalNotFound() {
  return (
    <html lang="fa-AF" dir="rtl">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link
          rel="preload"
          href="/fonts/IRANYekanXFaNum-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-white font-sans text-text-dark antialiased">
        <header className="border-b border-gray-100">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
            <Link href="/" aria-label={`${companyInfo.brandName} — صفحه اصلی`} className="flex items-center gap-2">
              <Image
                src="/images/brand/novatech-wordmark-navy.webp"
                alt={`${companyInfo.brandName} — ${companyInfo.nameFa}`}
                width={640}
                height={241}
                sizes="110px"
                priority
                style={{ width: 110, height: "auto" }}
              />
            </Link>
            {/* No second navigation here: the six routes a visitor needs are
                the pills below, and repeating them in the header made the links
                wrap on a narrow window. */}
            <Link href="/contact" className="text-sm text-gray-600">
              تماس با ما
            </Link>
          </div>
        </header>

        <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-6 py-24 text-center">
          <p className="fat text-[80px] leading-none text-primary md:text-[110px]">۴۰۴</p>
          <h1 className="text-2xl md:text-3xl">این صفحه پیدا نشد</h1>
          <p className="max-w-xl leading-8 text-gray-600">
            ممکن است آدرس تغییر کرده باشد یا صفحه حذف شده باشد. از مسیرهای زیر ادامه دهید یا با{" "}
            {companyInfo.brandName} تماس بگیرید.
          </p>
          <nav aria-label="پیشنهاد مسیرها" className="mt-2 flex flex-wrap justify-center gap-3">
            {suggestions.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full border border-primary px-5 py-2 text-primary transition-colors duration-300 hover:bg-primary hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="mt-6 text-sm text-gray-500">
            دفتر {companyInfo.brandName} در {companyInfo.address} — تلفن{" "}
            <a href={`tel:${companyInfo.primaryPhoneHref}`} dir="ltr" className="text-primary">
              {companyInfo.primaryPhoneLabel}
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
