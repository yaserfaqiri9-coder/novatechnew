import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { ArrowLeft, Check, X } from "lucide-react";
import ProductDemoSection from "./ProductDemoSection";
import ProductIcon from "./ProductIcon";
import ProductScreen from "./ProductScreen";
import { productHeroes } from "@/lib/product-heroes";
import type { ProductPageContent } from "@/lib/software-products";
import { teamMembers } from "@/lib/team";
import styles from "./SoftwareProductPage.module.css";
import { productScreenshots } from "@/lib/product-screenshots";
import ProductScreenshots from "./ProductScreenshots";

type Related = { href: string; title: string; text: string; avatar?: string };

/** Poster used on the home page showcases, where it differs from the page image. */
const showcasePoster: Record<string, string> = { "oil-and-gas-software": "/images/erp/novatech-oil-gas-poster.webp" };

const faNum = (value: number) => String(value).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

/**
 * The product page layout from `mockups/products` — hero with the product art,
 * the operating steps, the four daily wins, what each part of the system does,
 * manual work versus the system, how the price is decided, questions and the
 * demo request. Every claim on the page is read from `lib/software-products.ts`;
 * the mockup's placeholder numbers and example records are not carried over.
 */
export default function SoftwareProductPage({ product, related, formSource, children }: {
  product: ProductPageContent; related: Related[]; services?: Related[]; formSource: string; children?: ReactNode;
}) {
  // Both hero actions use Bold; discovering it late rewraps them on phones.
  preload("/fonts/IRANYekanXFaNum-Bold.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  const poster = { ...product.image, src: showcasePoster[product.slug] ?? product.image.src };
  const hero = productHeroes[product.slug];
  const screenshot = productScreenshots[product.slug]?.[0];
  const steps = product.workflow?.slice(0, 3) ?? [];
  const highlights = product.highlights.slice(0, 4);

  return (
    <article className={styles.page} data-header-offset data-software-product="">
      {/* ---- Hero ---------------------------------------------------------- */}
      <section className={styles.heroWrap}>
        <div className={`${styles.shell} ${styles.hero}`}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>
              <i className={styles.live} aria-hidden="true" />
              {product.kicker}
            </p>
            <h1 id="product-title">{product.name}{hero && (
              <span className={styles.accent}>
                <span className={styles.ink}>{hero.accent}</span>
                <svg className={styles.brush} viewBox="0 0 240 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 8.2C50 3 106 2.4 154 4c30 1 58 2.4 82 4.4" stroke="#8ce8d8" strokeWidth="3.6" strokeLinecap="round" />
                </svg>
              </span>
            )}</h1>
            <p className={styles.sub}>{product.lead}</p>
            <div className={styles.btns}>
              <a className={styles.btn} href="#product-demo">
                درخواست دموی رایگان
                <ArrowLeft size={17} aria-hidden="true" />
              </a>
              <a className={styles.btnLine} href="#product-features">
              <span className={styles.play} aria-hidden="true">▶</span>
              امکانات را ببینید
            </a>
            </div>
            <div className={styles.proof}>
              <span className={styles.proofAvatars} aria-hidden="true">
                {teamMembers.slice(0, 3).map((member) => (
                  <Image
                    key={member.slug}
                    src={member.image}
                    alt=""
                    width={60}
                    height={60}
                    sizes="30px"
                    style={{ objectPosition: member.focus }}
                    loading="lazy"
                  />
                ))}
              </span>
              <div className={styles.proofText}>
                <b>تیم نواتیک</b>
                <span>هرات · پشتیبانی فارسی</span>
              </div>
            </div>
          </div>

          <div className={styles.heroArt}>
            <span className={styles.glow} aria-hidden="true" />
            <span className={styles.ring} aria-hidden="true" />
            {hero && (
              <span className={styles.heroObject} aria-hidden="true">
                <Image
                  className={styles.heroObjectImg}
                  src={`/images/products/hero/${hero.object}.jpg`}
                  alt=""
                  width={512}
                  height={512}
                />
              </span>
            )}
            <div className={styles.devWrap}>
              <div className={styles.tablet}>
                {screenshot ? (
                  <div className={`${styles.screen} ${styles.screenshotScreen}`} tabIndex={0} role="region" aria-label={screenshot.alt}>
                    <Image {...screenshot} sizes="(min-width: 1100px) 344px, 80vw" preload unoptimized />
                  </div>
                ) : hero ? (
                  <ProductScreen screen={hero.screen} />
                ) : (
                  <div className={styles.screen}>
                    <span className={styles.cam} aria-hidden="true" />
                    <Image
                      src={poster.src}
                      alt={poster.alt}
                      width={poster.width}
                      height={poster.height}
                      sizes="(min-width: 1100px) 344px, (min-width: 720px) 60vw, 80vw"
                      preload
                    />
                  </div>
                )}
                <span className={styles.gloss} aria-hidden="true" />
              </div>
            </div>
            {hero && <p className={styles.artNote}>{screenshot ? "تصویر محیط سیستم" : "نمای نمونهٔ رابط؛ اعداد نمایشی است."}</p>}
          </div>
        </div>
      </section>

      <ProductScreenshots slug={product.slug} />

      {/* ---- Operating steps ----------------------------------------------- */}
      {steps.length > 0 && (
        <section className={styles.steps} aria-labelledby="product-steps-title">
          {/* The three steps are h3s with no h2 above them, which made the page
              jump from h1 straight to h3. The heading is visually hidden so the
              section looks exactly as designed; the accessible name replaces
              the old aria-label. */}
          <h2 id="product-steps-title" className="sr-only">مسیر کار در {product.name}</h2>
          <div className={`${styles.shell} ${styles.stepRow}`}>
            {steps.map((step, index) => (
              <div key={step.step} className={styles.step}>
                <span className={styles.stepIcon} aria-hidden="true">
                  <ProductIcon name={product.modules[index]?.icon ?? "file"} size={24} />
                  <span className={styles.stepNum}>{faNum(index + 1)}</span>
                </span>
                <h3>{step.step}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---- Four daily wins ------------------------------------------------ */}
      <section id="product-features" className={`${styles.sec} ${styles.shell}`} aria-labelledby="product-features-title">
        <header className={styles.secHead}>
          <h2 id="product-features-title">چهار چیز، هر روز</h2>
          <p>{product.name} کار روزانه را از چند فایل جدا به یک مسیر روشن می‌آورد</p>
        </header>
        <div className={styles.featGrid}>
          {highlights.map((item) => (
            <article key={item.title} className={styles.feat}>
              <div className={styles.featArt} aria-hidden="true">
                <span className={styles.featTile}>
                  <ProductIcon name={item.icon} size={26} />
                </span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---- What each part does -------------------------------------------- */}
      <section className={`${styles.sec} ${styles.shell}`} aria-labelledby="product-modules-title">
        <header className={styles.secHead}>
          <h2 id="product-modules-title">بخش‌های {product.name}</h2>
          <p>هر بخش را باز کنید تا ببینید دقیقاً چه کاری انجام می‌دهد</p>
        </header>
        <div className={styles.moduleGrid}>
          {product.modules.map((module) => (
            <details key={module.title} className={styles.moduleCard}>
              <summary>
                <span className={styles.moduleIcon} aria-hidden="true">
                  <ProductIcon name={module.icon} size={17} />
                </span>
                {module.title}
              </summary>
              <div className={styles.moduleBody}>
                <p>{module.summary}</p>
                <ul>
                  {module.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            </details>
          ))}
        </div>
        <div className={styles.audienceRow}>
          <strong>مناسب برای:</strong>
          {product.audience.map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>

      {children}

      {/* ---- Manual work versus the system ----------------------------------- */}
      {product.comparison.length > 0 && (
        <section className={`${styles.sec} ${styles.shell}`} aria-labelledby="product-compare-title">
          <header className={styles.secHead}>
            <h2 id="product-compare-title">الآن یا با سیستم</h2>
            <p>همان کار، در دو وضعیت</p>
          </header>
          <div className={styles.baGrid}>
            <div className={`${styles.baCard} ${styles.old}`}>
              <span className={styles.baTag}>الآن</span>
              {product.comparison.map((item) => (
                <div key={item.topic} className={styles.baRow}>
                  <span className={styles.ic} aria-hidden="true"><X size={11} /></span>
                  <span>
                    <b>{item.topic}</b>
                    {item.before}
                  </span>
                </div>
              ))}
            </div>
            <div className={`${styles.baCard} ${styles.new}`}>
              <span className={styles.baTag}>با نواتیک</span>
              {product.comparison.map((item) => (
                <div key={item.topic} className={styles.baRow}>
                  <span className={styles.ic} aria-hidden="true"><Check size={11} /></span>
                  <span>
                    <b>{item.topic}</b>
                    {item.after}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---- Pricing -------------------------------------------------------- */}
      <section className={`${styles.shell}`} aria-labelledby="product-price-title">
        <div className={styles.priceBand}>
          <div>
            <h2 id="product-price-title">قیمت بر اساس چه چیزی است؟</h2>
            <p>عدد نهایی پس از نیازسنجی و پیش از هر توافق، مکتوب می‌شود.</p>
            <div className={styles.factors}>
              {product.pricingFactors.map((factor) => <div key={factor} className={styles.factor}>{factor}</div>)}
            </div>
          </div>
          <div className={styles.priceCta}>
            <b>برآورد دقیق می‌خواهید؟</b>
            <p>دمو و نیازسنجی رایگان است</p>
            <a className={styles.btn} href="#product-demo">
              درخواست دمو
              <ArrowLeft size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* ---- Questions ------------------------------------------------------- */}
      <section id="product-faq" className={`${styles.sec} ${styles.shell}`} aria-labelledby="product-faq-title">
        <header className={styles.secHead}>
          <h2 id="product-faq-title">پرسش‌های پرتکرار</h2>
          <p>دربارهٔ {product.name}</p>
        </header>
        <div className={styles.faqGrid}>
          {product.faq.map((item) => (
            <details key={item.question} className={styles.faq}>
              <summary>
                <span className={styles.qIcon} aria-hidden="true">؟</span>
                {item.question}
              </summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <ProductDemoSection
        productName={product.name}
        activities={product.activities}
        pricingFactors={product.pricingFactors}
        formSource={formSource}
        alias={product.slug === "oil-and-gas-software" ? "mashal-demo" : undefined}
      />

      {/* ---- Related products ------------------------------------------------ */}
      {related.length > 0 && (
        <section className={`${styles.sec} ${styles.shell}`} aria-labelledby="product-related-title">
          <header className={styles.relHead}>
            <h2 id="product-related-title">محصولات مرتبط</h2>
            <Link href="/software-solutions">همهٔ نرم‌افزارها <ArrowLeft size={15} aria-hidden="true" /></Link>
          </header>
          <ul className={styles.relGrid}>
            {related.slice(0, 3).map((item) => (
              <li key={item.href} className={styles.rel}>
                <Link href={item.href}>
                  {item.avatar && <Image src={item.avatar} alt="" width={92} height={92} sizes="46px" loading="lazy" />}
                  <span>
                    {item.title}
                    <small>{item.text}</small>
                  </span>
                  <i aria-hidden="true"><ArrowLeft size={15} /></i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className={styles.noteBar}>
        اطلاعات این صفحه از مشخصات واقعی {product.name} آمده است؛ قیمت و دامنهٔ کار پس از نیازسنجی مشخص می‌شود.
      </p>
    </article>
  );
}
