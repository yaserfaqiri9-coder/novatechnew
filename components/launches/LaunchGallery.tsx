"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { SuccessfulLaunch } from "@/lib/successful-launches";
import { launchDetailPresentation } from "@/lib/launch-presentation";
import styles from "./Launches.module.css";

type Selection = { launch: SuccessfulLaunch; index: number };

export default function LaunchGallery({ launches }: { launches: SuccessfulLaunch[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const open = selection !== null;

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const opener = openerRef.current;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [open]);

  function show(event: MouseEvent<HTMLAnchorElement>, launch: SuccessfulLaunch, index: number) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!dialogRef.current?.showModal) return;
    event.preventDefault();
    openerRef.current = event.currentTarget;
    setSelection({ launch: launchDetailPresentation(launch), index });
  }

  const poster = selection?.launch.posters[selection.index];
  return <>
    <div className={styles.gallery}>
      {launches.map((launch) => <article key={launch.slug} id={launch.slug} className={styles.card}>
        <a href={launch.posters[0].src} className={styles.posterLink} aria-label={`مشاهده تصویر ${launch.client}`} onClick={(event) => show(event, launch, 0)}>
          <Image src={launch.posters[0].thumb} width={launch.posters[0].thumbWidth} height={launch.posters[0].thumbHeight} alt={launch.posters[0].alt} loading="lazy" unoptimized className={styles.poster} />
          <span className={styles.enlarge}>مشاهده تصویر ↗</span>
        </a>
        <div className={styles.cardBody}>
          <span className={styles.sector}>{launch.sector}</span>
          <h2>{launch.client}</h2>
          <p>{launch.summary}</p>
          {launch.posters.length > 1 && <div className={styles.variants} aria-label={`تصاویر ${launch.client}`}>
            {launch.posters.map((image, index) => <a key={image.src} href={image.src} aria-label={`مشاهده تصویر ${index + 1} ${launch.client}`} onClick={(event) => show(event, launch, index)}>
              <Image src={image.thumb} width={image.thumbWidth} height={image.thumbHeight} alt={image.alt} loading="lazy" unoptimized />
            </a>)}
          </div>}
          {launch.projectHref && <Link href={launch.projectHref} className={styles.textLink}>معرفی پروژه ←</Link>}
        </div>
      </article>)}
    </div>
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="launch-dialog-title"
      onCancel={(event) => { event.preventDefault(); setSelection(null); }}
      onClose={() => setSelection(null)}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) setSelection(null);
      }}>
      {selection && poster && <div className={styles.dialogPanel}>
        <div className={styles.dialogHeader}>
          <h2 id="launch-dialog-title">{selection.launch.client}</h2>
          <button type="button" onClick={() => setSelection(null)} className={styles.close} aria-label="بستن تصویر">بستن ×</button>
        </div>
        <Image key={poster.src} src={poster.src} width={poster.width} height={poster.height} alt={poster.alt} className={styles.fullPoster} unoptimized />
        <div className={styles.dialogFooter}>
          {selection.launch.posters.length > 1 && <div className={styles.variantButtons}>
            {selection.launch.posters.map((image, index) => <button key={image.src} type="button" aria-pressed={selection.index === index} onClick={() => setSelection({ launch: selection.launch, index })}>تصویر {index + 1}</button>)}
          </div>}
          <a href={poster.src} target="_blank" rel="noopener noreferrer" className={styles.textLink}>باز کردن تصویر کامل ↗</a>
        </div>
      </div>}
    </dialog>
  </>;
}
