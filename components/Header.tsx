"use client";
import Image from "next/image";
import IntentLink from "@/components/IntentLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { companyInfo } from "@/lib/site-content";

import styles from "./Header.module.css";

/* Header layout: three-column grid (right nav / centred logo / left nav + CTA),
   a navy tab at the top edge, and a white notch hanging under the logo that
   cuts into whatever sits below the header. All sizes are in `--u` units
   (see Header.module.css) so the whole header scales with the viewport. */

const products = [
  { href: "/oil-and-gas-software", label: "مشعل؛ مدیریت تجارت نفت و گاز", en: "Mashal Oil & Gas ERP" },
  { href: "/accounting-software", label: "ناظر؛ حسابداری و مدیریت مالی", en: "Nazer Accounting" },
  { href: "/portfolio/logistics-management-system", label: "نرم‌افزار کارگو و لجستیک", en: "Cargo & Logistics" },
  { href: "/portfolio/warehouse-management-system", label: "نرم‌افزار مدیریت گدام", en: "Warehouse Management" },
  { href: "/portfolio/supermarket-management-system", label: "نرم‌افزار سوپرمارکت", en: "Supermarket" },
  { href: "/portfolio/restaurant-pos", label: "نرم‌افزار رستورانت", en: "Restaurant POS" },
  { href: "/portfolio/fuel-station-management-system", label: "نرم‌افزار تانک تیل و پمپ استیشن", en: "Fuel Station" },
  { href: "/portfolio/attendance-system", label: "سیستم حضور و غیاب", en: "Attendance" },
  { href: "/portfolio/travel-agency-system", label: "نرم‌افزار شرکت‌های سیاحتی", en: "Travel Agency" },
  { href: "/portfolio/tailoring-management-system", label: "نرم‌افزار کارگاه خیاطی", en: "Tailoring" },
];

// The footer lists the same services. Business systems and ERP are listed too, so both pages
// receive a site-wide internal link.
const services = [
  { href: "/web-design", label: "طراحی سایت", en: "Web Design" },
  { href: "/software-solutions", label: "نرم‌افزار اختصاصی", en: "Custom Software" },
  { href: "/database-solutions", label: "طراحی و توسعه دیتابیس", en: "Database Solutions" },
  { href: "/business-systems", label: "سیستم‌های مدیریت کسب‌وکار", en: "Business Systems" },
  { href: "/erp", label: "نرم‌افزار ERP", en: "ERP Software" },
  { href: "/graphic-design", label: "طراحی گرافیک", en: "Graphic Design" },
];

const flatLinks = [
  { href: "/portfolio", label: "نمونه کارها", en: "Portfolio", hrefEn: "/en/case-studies" },
  { href: "/blog", label: "مقالات و راهنماها", en: "Articles (Dari)" },
  { href: "/about", label: "درباره ما", en: "About Novatech", hrefEn: "/en" },
  { href: "/contact", label: "تماس با ما", en: "Contact (Dari)" },
  { href: "/herat", label: "دفتر هرات", en: "Herat office (Dari)" },
];

const ServicesIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 12 10.5v6a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 3 16.5z"/><path d="M15.2 2.9a1.2 1.2 0 0 1 2.1 0l4.1 7.2a1.2 1.2 0 0 1-1 1.9h-8.3a1.2 1.2 0 0 1-1-1.9z"/><circle cx="16.5" cy="17.5" r="4.5"/></svg>
);
const StarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.1 2.6a1 1 0 0 1 1.8 0l2.4 5 5.5.7a1 1 0 0 1 .6 1.7l-4 3.8 1 5.4a1 1 0 0 1-1.5 1.1L12 17.7l-4.9 2.6a1 1 0 0 1-1.5-1.1l1-5.4-4-3.8a1 1 0 0 1 .6-1.7l5.5-.7z"/></svg>
);
const ProductsIcon = () => (
  <svg viewBox="0 0 28 24" aria-hidden="true"><path d="M5.5 3h19A2.5 2.5 0 0 1 27 5.5v13a2.5 2.5 0 0 1-2.5 2.5H3.4a1 1 0 0 1-.9-1.3L3 18V5.5A2.5 2.5 0 0 1 5.5 3"/><text x="15" y="16.6" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif" fill="#fff">ERP</text></svg>
);
const LeapIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 2.6a1 1 0 0 1 .3 1L17 20.5a1 1 0 0 1-1.8.3l-3.5-5.2-5.3 3.6a.6.6 0 0 1-.9-.6l.9-5.9-4.7-2a1 1 0 0 1 .1-1.9l17-6.4a1 1 0 0 1 .6.2"/></svg>
);

/** Grey shield with a navy diamond and a mint chevron; points down by default. */
export function NavBadge({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 20" aria-hidden="true" focusable="false">
      <path fill="#f1f1f1" d="M11 .5c.9 0 1.6.5 2.3 1.2l7 5.9c.9.8.9 2 .1 2.8l-7.8 8.2a2.2 2.2 0 0 1-3.2 0L1.6 10.4c-.8-.8-.8-2 .1-2.8l7-5.9C9.4 1 10.1.5 11 .5"/>
      <path fill="#47445f" stroke="#47445f" strokeWidth=".8" strokeLinejoin="round" d="M11 3.1 14 6.3 11 9.5 8 6.3z"/>
      <path fill="none" stroke="#54dcc6" strokeWidth="2.6" d="m4.8 9.3 6.2 6.2 6.2-6.2"/>
    </svg>
  );
}

export default function Header({ language = "fa-AF" }: { language?: "fa-AF" | "en-AF" | "ps-AF" }) {
  const path = usePathname();
  const english = language === "en-AF";
  const serviceHref = (href: string) => english ? ({
    "/web-design": "/en/website-design-afghanistan",
    "/software-solutions": "/en/software-development-afghanistan",
    "/database-solutions": "/en/custom-database-development-afghanistan",
    "/business-systems": "/en/erp-accounting-software-afghanistan",
    "/erp": "/en/erp-accounting-software-afghanistan",
    "/oil-and-gas-software": "/en/oil-and-gas-erp-afghanistan",
  } as Record<string, string>)[href] ?? href : href;
  const homeHref = english ? "/en" : "/";
  const homeLabel = english ? "Home" : "صفحه اصلی";
  const [menuRequested, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(path);
  const menuOpen = menuRequested && menuPath === path;
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const productsMenu = useRef<HTMLDetailsElement>(null);
  const servicesMenu = useRef<HTMLDetailsElement>(null);

  const openMenu = (trigger: HTMLElement) => { lastTrigger.current = trigger; setMenuPath(path); setMenuOpen(true); };
  const closeMenu = () => setMenuOpen(false);
  const closeAll = () => { setMenuOpen(false); for (const menu of [productsMenu, servicesMenu]) if (menu.current) menu.current.open = false; };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      for (const menu of [productsMenu, servicesMenu]) {
        if (menu.current?.open) { menu.current.open = false; menu.current.querySelector("summary")?.focus(); }
      }
      setMenuOpen(false);
    };
    const outside = (e: PointerEvent) => {
      for (const menu of [productsMenu, servicesMenu]) {
        if (menu.current?.open && !menu.current.contains(e.target as Node)) menu.current.open = false;
      }
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", outside); };
  }, []);

  // The header stays pinned on every page: publish its height so pinned sections and
  // anchor jumps land below it, and lift it with a shadow once the page moves under it.
  // Neither value is read synchronously on mount: reading layout (scrollY,
  // getBoundingClientRect) while the page hydrates forced the browser's first,
  // most expensive layout into the middle of a script task. Both observers
  // report after the browser has laid out on its own.
  useEffect(() => {
    const header = root.current;
    if (!header) return;
    // The height goes into a sheet of its own, set only on `html` (anchor
    // offset) and on the few `[data-header-offset]` boxes that pin below the
    // header. Written to <html> as an inherited custom property, it restyled
    // every element of the page: a 600-800ms task on a throttled phone home page.
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("html{}[data-header-offset]{}");
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    const [rootRule, offsetRule] = Array.from(sheet.cssRules) as CSSStyleRule[];
    let written = "";
    const sizing = new ResizeObserver(([entry]) => {
      const height = `${Math.round(entry.borderBoxSize?.[0]?.blockSize ?? header.getBoundingClientRect().height)}px`;
      if (height === written) return;
      written = height;
      rootRule.style.setProperty("scroll-padding-top", `calc(${height} + 16px)`);
      offsetRule.style.setProperty("--site-header-height", height);
    });
    sizing.observe(header);
    // `scrolled` is true once the page has moved more than 8px: a 1px marker at
    // y=8 leaving the viewport says the same thing without a scroll listener.
    const marker = document.createElement("span");
    marker.setAttribute("aria-hidden", "true");
    marker.style.cssText = "position:absolute;top:8px;left:0;width:1px;height:1px;pointer-events:none;visibility:hidden";
    document.body.prepend(marker);
    const scrolled = new IntersectionObserver(([entry]) => {
      const next = String(!entry.isIntersecting);
      if (header.dataset.scrolled !== next) header.dataset.scrolled = next;
    });
    scrolled.observe(marker);
    return () => {
      sizing.disconnect();
      scrolled.disconnect();
      marker.remove();
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((item) => item !== sheet);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      panel.current?.querySelector<HTMLElement>("button, a")?.focus();
      return () => { document.body.style.overflow = previous; };
    }
    lastTrigger.current?.focus();
  }, [menuOpen]);

  const current = (href: string) => (path === href ? "page" : undefined);

  return (
    <>
      <header ref={root} id="header" className={`${styles.header} ${path !== (english ? "/en" : "/") ? styles.inner : ""}`} lang={language} dir={english ? "ltr" : "rtl"}>
        <div className={styles.wrapper}>
          <svg className={styles.tab} viewBox="0 0 170 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path d="M0 0h170c-10 0-18 2-23 9-4 6-9 9-19 9H42c-10 0-15-3-19-9-5-7-13-9-23-9"/>
          </svg>
          <div className={styles.container}>
            <div className={styles.grid}>
              <div className={`${styles.side} ${styles.right}`}>
                <button type="button" className={styles.mobileMenu} onClick={e => openMenu(e.currentTarget)} aria-expanded={menuOpen} aria-controls="site-offcanvas">
                  <span className={styles.mobileServicesIcon} aria-hidden="true"><ServicesIcon /></span>
                  {english ? "Novatech services" : "خدمات نواتیک"}
                </button>
                <nav className={styles.navContainer} aria-label={english ? "Main navigation" : "منوی اصلی"}>
                  <ul className={styles.nav}>
                    <li className={styles.item}>
                      <details ref={servicesMenu} name="desktop-navigation" className={styles.dropdown}>
                  <summary className={styles.link}>
                          <span className={`${styles.icon} ${styles.iconServices}`}><ServicesIcon /></span>{english ? "Novatech services" : "خدمات نواتیک"}
                        </summary>
                        <ul className={styles.dropdownList}>
                          {services.map(item => (
                            <li key={item.href}><IntentLink href={serviceHref(item.href)} onClick={closeAll} aria-current={current(serviceHref(item.href))}>{english ? item.en : item.label}</IntentLink></li>
                          ))}
                        </ul>
                      </details>
                    </li>
                    <li className={styles.item}>
                      <IntentLink href={english ? "/en/case-studies" : "/portfolio"} className={styles.link} aria-current={current(english ? "/en/case-studies" : "/portfolio")}>
                        <span className={`${styles.icon} ${styles.iconStar}`}><StarIcon /></span>{english ? "Case studies" : "نمونه‌کارها"}
                      </IntentLink>
                    </li>
                    <li className={styles.item}>
                      <details ref={productsMenu} name="desktop-navigation" className={styles.dropdown}>
                        <summary className={styles.link}>
                          <span className={`${styles.icon} ${styles.iconProducts}`}><ProductsIcon /></span>{english ? "Products" : "محصولات"}
                        </summary>
                        <ul className={styles.dropdownList}>
                          {products.map(item => (
                            <li key={item.href}><IntentLink href={english && item.href === "/oil-and-gas-software" ? "/en/oil-and-gas-erp-afghanistan" : item.href} onClick={closeAll} aria-current={current(item.href)}>{english ? item.en : item.label}</IntentLink></li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  </ul>
                </nav>
              </div>

              <div className={styles.logoCol}>
                  <IntentLink href={homeHref} className={styles.logo} aria-label={english ? `${companyInfo.brandNameEn} — Home` : `${companyInfo.brandName} — صفحه اصلی`}>
                  <span className={styles.circle}>
                    <span className={styles.circleInside} />
                    <span className={styles.circleMark} aria-hidden="true" />
                  </span>
                  <span className={styles.logotype}>
                    <Image src="/images/brand/novatech-wordmark-navy.webp" alt={english ? companyInfo.nameEn : `${companyInfo.brandName} — ${companyInfo.nameFa}`} width={640} height={241} loading="eager" sizes="120px" />
                  </span>
                </IntentLink>
              </div>

              <div className={`${styles.side} ${styles.left}`}>
                <nav className={styles.navContainer} aria-label={english ? "Additional navigation" : "منوی تکمیلی"}>
                  <ul className={styles.nav}>
                    <li className={styles.item}>
                  <IntentLink href="/blog" className={`${styles.link} ${styles.leap}`} aria-current={current("/blog")}>
                        <span className={`${styles.icon} ${styles.iconLeap}`}><LeapIcon /></span>{english ? "Articles" : "مقالات"}
                      </IntentLink>
                    </li>
                    <li className={styles.item}><IntentLink href={english ? "/en" : "/about"} className={styles.link} aria-current={current(english ? "/en" : "/about")}>{english ? "About" : "درباره ما"}</IntentLink></li>
                    <li className={styles.item}><IntentLink href="/contact" className={styles.link} aria-current={current("/contact")}>{english ? "Contact (Dari)" : "تماس با ما"}</IntentLink></li>
                  </ul>
                </nav>
                <div className={styles.btns}>
                  <IntentLink href="/contact" className={styles.request}>
                    <span>{english ? "Discuss a project" : "درخواست مشاوره"}</span>
                    <NavBadge className={styles.requestBadge} />
                  </IntentLink>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.notch} aria-hidden="true">
          <svg className={styles.notchShape} viewBox="0 0 270 65" focusable="false">
            <path d="M0 0h270c-17 0-21 9-25 20s-8 21-26 21h-65c-4 0-5 3-5 6 0 4-4 6-7 9l-5 6c-1 1.3-3 1.3-4 0l-5-6c-3-3-7-5-7-9 0-3-1-6-5-6H51C33 41 29 31 25 20S17 0 0 0"/>
          </svg>
          <NavBadge className={styles.notchBadge} />
        </div>
      </header>

      <div className={`${styles.overlay} ${menuOpen ? styles.overlayActive : ""}`} onClick={closeMenu} aria-hidden="true" />
      <div
        ref={panel}
        id="site-offcanvas"
        className={`${styles.offcanvas} ${menuOpen ? styles.offcanvasActive : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={english ? "Site navigation" : "منوی سایت"}
        lang={language}
        dir={english ? "ltr" : "rtl"}
        inert={!menuOpen}
      >
        <div className={styles.offcanvasHeader}>
          <IntentLink href={homeHref} onClick={closeMenu} className={styles.offcanvasLogo} aria-label={english ? "Novatech home" : "صفحه اصلی نواتیک"}>
            <Image src="/images/brand/novatech-wordmark-navy.webp" alt="" width={640} height={241} sizes="150px" />
          </IntentLink>
          <button type="button" className={styles.offcanvasClose} onClick={closeMenu} aria-label={english ? "Close menu" : "بستن منو"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className={styles.offcanvasBody}>
          <nav aria-label={english ? "Site navigation" : "راهنمای سایت"} className={styles.offcanvasNav}>
            <ul className={styles.flatMenu}>
              <li><IntentLink href={homeHref} onClick={closeMenu} aria-current={current(homeHref)}>{homeLabel}</IntentLink></li>
              {flatLinks.map(item => (
                <li key={item.href}><IntentLink href={item.hrefEn ?? item.href} onClick={closeMenu} aria-current={current(item.hrefEn ?? item.href)}>{english ? item.en : item.label}</IntentLink></li>
              ))}
            </ul>
            {[{ title: english ? "Novatech products" : "محصولات نواتیک", items: products }, { title: english ? "Novatech services" : "خدمات نواتیک", items: services }].map(group => (
              <details key={group.title} className={styles.menuGroup} open={group.items.some(item => path === item.href) || undefined}>
                <summary>{group.title}<span aria-hidden="true" /></summary>
                <ul className={styles.levelMenu}>
                  {group.items.map(item => (
                    <li key={item.href}><IntentLink href={group.title.includes("products") && item.href === "/oil-and-gas-software" ? "/en/oil-and-gas-erp-afghanistan" : serviceHref(item.href)} onClick={closeMenu} aria-current={current(serviceHref(item.href))}>{english ? item.en : item.label}</IntentLink></li>
                  ))}
                </ul>
              </details>
            ))}
          </nav>
          <div className={styles.offcanvasBtns}>
            <IntentLink href="/contact" onClick={closeMenu} className={styles.offcanvasRequest}>{english ? "Discuss a project" : "درخواست مشاوره"}</IntentLink>
            <a href={`tel:${companyInfo.primaryPhoneHref}`} className={styles.offcanvasPhone} dir="ltr">{companyInfo.primaryPhoneLabel}</a>
          </div>
        </div>
      </div>
    </>
  );
}
