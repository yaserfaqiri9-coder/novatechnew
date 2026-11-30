"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import styles from "./Footer.module.css";

type Transition = { animations: Animation[]; ghosts: HTMLElement[] };
const transitions = new WeakMap<HTMLElement, Transition>();
const options = { duration: 260, easing: "cubic-bezier(.25,.1,.25,1)" };

/** Layout changes once; transforms compensate both layout and bottom scroll clamping. */
export default function FooterMenu({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const menu = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const footer = menu.current?.closest("footer");
    return () => {
      if (!footer) return;
      const running = transitions.get(footer);
      running?.animations.forEach(animation => animation.cancel());
      running?.ghosts.forEach(ghost => ghost.remove());
      transitions.delete(footer);
    };
  }, []);

  const toggle = () => {
    const nav = menu.current;
    const body = panel.current;
    const footer = nav?.closest("footer");
    if (!nav || !body || !footer) { setOpen(value => !value); return; }
    const running = transitions.get(footer);
    const previousGhost = running?.ghosts.find(ghost => ghost.parentElement === nav);
    const currentClip = getComputedStyle(previousGhost ?? body).clipPath;
    const fromClip = currentClip === "none" ? (open ? "inset(0% 0 0)" : "inset(0 0 100%)") : currentClip;
    const nodes = Array.from(footer.querySelectorAll<HTMLElement>("[data-footer-motion]"));
    // Batch reads before cancelling an interrupted animation, then batch the
    // final reads after the single React/layout update. No layout work per frame.
    const before = new Map(nodes.map(node => [node, node.getBoundingClientRect()]));
    const ghost = open ? body.cloneNode(true) as HTMLElement : null;
    const bodyTop = body.offsetTop;
    const bodyWidth = body.offsetWidth;
    running?.animations.forEach(animation => animation.cancel());
    running?.ghosts.forEach(node => node.remove());
    flushSync(() => setOpen(value => !value));
    const after = new Map(nodes.map(node => [node, node.getBoundingClientRect()]));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { transitions.delete(footer); return; }
    const next: Transition = { animations: [], ghosts: [] };
    transitions.set(footer, next);
    const delta = (node: HTMLElement) => (before.get(node)?.top ?? 0) - (after.get(node)?.top ?? 0);
    nodes.forEach(node => {
      const old = before.get(node);
      const final = after.get(node);
      if (!old?.width || !final?.width) return;
      const parent = node.parentElement?.closest<HTMLElement>("[data-footer-motion]");
      const y = delta(node) - (parent && before.has(parent) ? delta(parent) : 0);
      if (Math.abs(y) < 0.1) return;
      next.animations.push(node.animate([
        { transform: `translate3d(0,${y}px,0)` },
        { transform: "translate3d(0,0,0)" },
      ], { ...options, composite: "add" }));
    });
    if (ghost) {
      ghost.removeAttribute("id");
      ghost.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      ghost.setAttribute("aria-hidden", "true");
      ghost.inert = true;
      Object.assign(ghost.style, { display: "block", position: "absolute", top: `${bodyTop}px`, left: "0", width: `${bodyWidth}px`, pointerEvents: "none", zIndex: "2" });
      nav.appendChild(ghost);
      next.ghosts.push(ghost);
      next.animations.push(ghost.animate([{ clipPath: fromClip, opacity: 1 }, { clipPath: "inset(0 0 100%)", opacity: 0 }], { ...options, fill: "forwards" }));
    } else {
      next.animations.push(body.animate([{ clipPath: fromClip }, { clipPath: "inset(0 0 0%)" }], options));
    }
    void Promise.allSettled(next.animations.map(animation => animation.finished)).then(() => {
      if (transitions.get(footer) !== next) return;
      next.ghosts.forEach(node => node.remove());
      transitions.delete(footer);
    });
  };

  return <nav ref={menu} className={styles.menu} aria-label={title} data-open={open} data-footer-motion="">
    <h3 className={styles.menuHeading}>{title}</h3>
    <button className={styles.menuButton} type="button" aria-expanded={open} aria-controls={id} onClick={toggle}>
      {title}<span className={`${styles.icon} ${styles.chevron}`} aria-hidden="true" />
    </button>
    <div ref={panel} className={styles.menuBody} id={id}><div className={styles.menuContents}>{children}</div></div>
    <span className={styles.menuDivider} data-footer-motion="" aria-hidden="true" />
  </nav>;
}
