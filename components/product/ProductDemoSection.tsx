"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, MapPin, MousePointerClick, Phone, X } from "lucide-react";
import LeadForm from "@/components/LeadForm";
import { afghanistanProvinces, afghanistanViewBox } from "@/lib/afghanistan-provinces";
import { companyInfo } from "@/lib/site-content";
import { teamMembers } from "@/lib/team";
import styles from "./ProductExperience.module.css";
import pageStyles from "./SoftwareProductPage.module.css";

const FORM_ID = "product-demo-form";

/**
 * Demo request laid out like the reference "representatives" band: copy and two
 * actions on one side, a grey province map on the other. Picking a province (or
 * the demo button) opens a dialog holding the lead form, with the province filled in.
 */
export default function ProductDemoSection({ productName, activities, pricingFactors, formSource, alias }: {
  productName: string; activities: string[]; pricingFactors: string[]; formSource: string; alias?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [focused, setFocused] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const titleId = useId();
  const province = active === null ? null : afghanistanProvinces[active];

  useEffect(() => {
    const form = document.getElementById(FORM_ID);
    const reset = () => setActive(null);
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, []);

  function open(index: number | null) {
    if (index !== null) { setActive(index); setFocused(index); }
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function navigate(event: KeyboardEvent<SVGPathElement>, index: number) {
    if (["Enter", " "].includes(event.key)) { event.preventDefault(); open(index); return; }
    const step = ["ArrowLeft", "ArrowDown"].includes(event.key) ? 1 : ["ArrowRight", "ArrowUp"].includes(event.key) ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + afghanistanProvinces.length) % afghanistanProvinces.length;
    setFocused(next);
    paths.current[next]?.focus();
  }

  const hovered = preview ?? active;
  return <section id="product-pricing" className={styles.demo} aria-labelledby="product-demo-title">
    {alias && <span id={alias} className={pageStyles.fragmentAlias} aria-hidden="true" />}
    <div id="product-demo" className={`${pageStyles.shell} ${styles.demoGrid}`}>
      <div className={styles.demoCopy}>
        <p className={styles.demoKicker}>درخواست دموی {productName}</p>
        <h2 id="product-demo-title">هر ولایتی که باشید، نواتیک کنار شماست!</h2>
        <p>هرجا باشید، ما هم هستیم که زبان کسب‌وکار شما را بفهمیم و همراهتان باشیم. ولایت خود را روی نقشه انتخاب کنید تا دمو را متناسب با کار شما آماده کنیم.</p>
        <div className={styles.demoActions}>
          <button type="button" className={styles.demoPrimary} onClick={() => open(null)}>درخواست دموی رایگان <ArrowLeft size={18} /></button>
          <a className={styles.demoGhost} href={`tel:${companyInfo.primaryPhoneHref}`}><Phone size={16} />تماس با نواتیک <span dir="ltr">{companyInfo.primaryPhoneLabel}</span></a>
        </div>
        <details className={styles.demoPrice}><summary>قیمت چطور مشخص می‌شود؟</summary><p>قیمت پس از نیازسنجی مشخص می‌شود و به این موارد بستگی دارد:</p><ul>{pricingFactors.map(factor => <li key={factor}>{factor}</li>)}</ul></details>
      </div>

      <div className={styles.mapStage}>
        <span className={styles.mapGlow} aria-hidden="true" />
        <svg className={styles.map} viewBox={afghanistanViewBox} aria-label="نقشهٔ ولایت‌های افغانستان؛ برای درخواست دمو ولایت خود را انتخاب کنید" onMouseLeave={() => setPreview(null)}>
          {afghanistanProvinces.map((item, index) => <path key={item.id} ref={node => { paths.current[index] = node; }} d={item.path} role="button" tabIndex={index === focused ? 0 : -1}
            aria-label={`${item.name}؛ درخواست دمو`} aria-pressed={active === index} onClick={() => open(index)} onMouseEnter={() => setPreview(index)}
            onFocus={() => { setFocused(index); setPreview(index); }} onBlur={() => setPreview(null)} onKeyDown={event => navigate(event, index)}><title>{item.name}</title></path>)}
        </svg>
        <p className={styles.mapHint} aria-live="polite">{hovered !== null ? <><MapPin size={15} />{afghanistanProvinces[hovered].name}</> : <><MousePointerClick size={15} />روی ولایت خود کلیک کنید</>}</p>
        <div className={`${styles.mapCard} ${styles.mapCardTeam}`}>
          <strong><b>۳۴</b> ولایت افغانستان</strong>
          <span className={styles.avatars} aria-hidden="true">{teamMembers.slice(0, 5).map(member => <Image key={member.slug} src={member.image} alt="" width={40} height={40} style={{ objectPosition: member.focus }} loading="lazy" />)}</span>
        </div>
        <div className={`${styles.mapCard} ${styles.mapCardDemo}`}>
          <span className={styles.pie} aria-hidden="true" />
          <strong><b>رایگان</b> دمو پیش از هر توافق</strong>
        </div>
        <small className={styles.mapCredit}>مرزها: <a href="https://www.geoboundaries.org/api/current/gbOpen/AFG/ADM1/" target="_blank" rel="noreferrer">geoBoundaries</a></small>
      </div>
    </div>

    <dialog ref={dialog} className={styles.modal} aria-labelledby={titleId} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className={styles.modalHead}>
        <h3 id={titleId}>ولایت انتخابی: <span>{province?.name ?? "هنوز انتخاب نشده"}</span></h3>
        <button type="button" className={styles.modalClose} aria-label="بستن" onClick={() => dialog.current?.close()}><X size={22} /></button>
      </div>
      <LeadForm id={FORM_ID} source={formSource} className={styles.modalForm}>
        <fieldset className={styles.segment}>
          <legend>نوع فعالیت</legend>
          {activities.map(activity => <label key={activity}><input type="radio" name="activity" value={activity} required /><span>{activity}</span></label>)}
        </fieldset>
        <div className={pageStyles.fieldGrid}>
          <label>ولایت<select name="province" required autoComplete="address-level1" value={province?.name ?? ""} onChange={event => {
            const index = afghanistanProvinces.findIndex(item => item.name === event.target.value);
            setActive(index < 0 ? null : index);
          }}><option value="">انتخاب ولایت</option>{afghanistanProvinces.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label>
          <label>نام و تخلص<input name="name" type="text" autoComplete="name" required /></label>
          <label>نام شرکت یا کسب‌وکار<input name="company" type="text" autoComplete="organization" required /></label>
          <label>شماره تماس<input name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required /></label>
          <label className={pageStyles.wideField}>توضیح نیاز شما (اختیاری)<textarea name="message" rows={2} /></label>
        </div>
        <button type="submit" className={styles.demoPrimary}>ارسال درخواست دمو <ArrowLeft size={18} /></button>
      </LeadForm>
    </dialog>
  </section>;
}
