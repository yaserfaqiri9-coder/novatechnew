"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { CertificateImageData } from "./CertificateImage";
import styles from "./Appreciations.module.css";
import launchStyles from "@/components/launches/Launches.module.css";

export default function CertificateViewer({ document, appearance = "default" }: { document: CertificateImageData; appearance?: "default" | "launch" }) {
  const launch = appearance === "launch";
  const [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  return <>
    <button ref={trigger} type="button" className={launch ? styles.launchImageButton : styles.imageButton}
      aria-label={`بزرگ‌نمایی تقدیرنامه ${document.issuerName}`} aria-haspopup="dialog"
      onClick={() => { setOpened(true); dialog.current?.showModal(); }}>
      <Image src={document.previewImage} alt={document.alt} width={document.width} height={document.height}
        className={launch ? launchStyles.poster : undefined}
        sizes={launch ? "(max-width: 760px) 92vw, 850px" : "(max-width: 760px) 80vw, (max-width: 1050px) 44vw, 320px"} loading="lazy" />
      <span className={launch ? launchStyles.enlarge : styles.zoomHint}>بزرگ‌نمایی تصویر <span aria-hidden="true">↗</span></span>
    </button>
    <dialog ref={dialog} className={launch ? launchStyles.dialog : styles.dialog} aria-label={`تصویر اصلی تقدیرنامه ${document.issuerName}`}
      onClose={() => trigger.current?.focus()}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && event.target === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && event.target === last) { event.preventDefault(); first?.focus(); }
      }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className={launch ? launchStyles.dialogPanel : undefined}>
      <div className={launch ? launchStyles.dialogHeader : styles.dialogHeader}>
        <h2 className={launch ? undefined : styles.dialogTitle}>{document.issuerName}</h2>
        <button type="button" autoFocus className={launch ? launchStyles.close : undefined} aria-label="بستن تصویر" onClick={() => dialog.current?.close()}>بستن ×</button>
      </div>
      <div className={launch ? undefined : styles.dialogImage}>
        {opened && <Image src={document.originalImage} width={1400} height={1400} alt={document.alt} className={launch ? launchStyles.fullPoster : undefined} unoptimized loading="eager" />}
      </div>
      <div className={launch ? launchStyles.dialogFooter : undefined}><a href={document.originalImage} className={launch ? launchStyles.textLink : styles.textLink}>مشاهده فایل اصلی تقدیرنامه ↗</a></div>
      </div>
    </dialog>
  </>;
}
