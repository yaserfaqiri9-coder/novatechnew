"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductIcon from "./ProductIcon";
import type { ProductIcon as IconName } from "@/lib/software-products";
import styles from "./ProductExperience.module.css";

export type Benefit = { title: string; text: string; icon: IconName };

/** Signed distance of card `index` from the active card on a looping track; positive is the next card (to the left in RTL). */
function offsetOf(index: number, active: number, count: number) {
  let distance = index - active;
  if (distance > count / 2) distance -= count;
  if (distance < -count / 2) distance += count;
  return distance;
}

/**
 * The curve of the reference carousel: direct neighbours dip and tilt away from
 * the centre, farther cards are reined in so they never shrink to thumbnails,
 * and only the three middle cards stay fully opaque.
 */
function arcStyle(distance: number) {
  const far = Math.abs(distance);
  const side = Math.sign(distance);
  let lift = far * 25, depth = -far * 120, tilt = -distance * 6, turn = distance * 12, scale = 1 - far * 0.05;
  if (far > 1) {
    lift = 25 + (far - 1) * 50;
    depth = -120 - (far - 1) * 40;
    tilt = -side * (6 + (far - 1) * 2);
    turn = side * (12 + (far - 1) * 4);
    scale = 0.95 - (far - 1) * 0.02;
  }
  return {
    transform: `translate3d(calc(var(--arc-step) * ${-distance}), ${lift}px, ${depth}px) rotateY(${turn}deg) rotateZ(${tilt}deg) scale(${scale})`,
    opacity: far > 1 ? Math.max(0, 1 - (far - 1) * 0.35) : 1,
    zIndex: Math.round(10 - far * 3),
  };
}

/** Curved 3D benefit carousel: buttons, bullets, arrow keys and swipe all move one card at a time. */
export default function ProductBenefitsArc({ items, label }: { items: Benefit[]; label: string }) {
  const count = items.length;
  // `from` is the card that was active before the last move, so a card that wraps
  // from one end of the track to the other jumps instead of sweeping across.
  const [{ active, from }, setPosition] = useState({ active: 0, from: 0 });
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const go = (next: number) => setPosition(current => ({ active: (next + count) % count, from: current.active }));
  const step = (delta: number) => go(active + delta);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // RTL: the next card sits to the left.
    if (event.key === "ArrowLeft") { event.preventDefault(); step(1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); step(-1); }
  }
  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return;
    const delta = event.clientX - dragStart.current;
    dragStart.current = null;
    // A swipe ends with a click on whichever card is under the pointer; that click must not move the track again.
    dragged.current = Math.abs(delta) > 40;
    if (dragged.current) step(delta > 0 ? 1 : -1);
  }

  return <div className={styles.arc} role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0} onKeyDown={onKeyDown}
    onPointerDown={event => { dragged.current = false; if (event.pointerType !== "mouse" || event.button === 0) dragStart.current = event.clientX; }} onPointerUp={onPointerUp} onPointerCancel={() => { dragStart.current = null; }}>
    <ul className={styles.arcTrack}>
      {items.map((item, index) => {
        const distance = offsetOf(index, active, count);
        const wrapped = Math.abs(distance - offsetOf(index, from, count)) > 1;
        return <li key={item.title} className={styles.arcCard} style={{ ...arcStyle(distance), transitionDuration: wrapped ? "0ms" : undefined }}
          aria-roledescription="slide" aria-label={`${(index + 1).toLocaleString("fa-AF")} از ${count.toLocaleString("fa-AF")}`} aria-current={distance === 0 || undefined}
          onClick={() => { if (dragged.current) dragged.current = false; else if (distance !== 0) go(index); }}>
          <div className={styles.arcArt} aria-hidden="true"><span className={styles.arcDots} /><span className={styles.arcIcon}><ProductIcon name={item.icon} size={46} /></span></div>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </li>;
      })}
    </ul>
    <button type="button" className={`${styles.arcButton} ${styles.arcPrev}`} aria-label="کارت قبلی" onClick={() => step(-1)}><ChevronRight size={22} /></button>
    <button type="button" className={`${styles.arcButton} ${styles.arcNext}`} aria-label="کارت بعدی" onClick={() => step(1)}><ChevronLeft size={22} /></button>
    <div className={styles.arcBullets}>{items.map((item, index) => <button key={item.title} type="button" aria-label={`نمایش «${item.title}»`} aria-pressed={index === active} onClick={() => go(index)} />)}</div>
  </div>;
}
