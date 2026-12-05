"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A compositor-driven loop; dragging scrubs its phase instead of restarting it. */
export default function LogoRibbon({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    const track = root?.firstElementChild as HTMLElement | null;
    if (!root || !track) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const duration = 74_000;
    let animation: Animation | null = null;
    let cycleWidth = 1;
    let visible = false;
    let hovered = false;
    let focused = false;
    let interacting = false;
    let timer = 0;
    let pointer = -1;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let dragging = false;
    const update = () => {
      if (animation && visible && !document.hidden && !hovered && !focused && !interacting) animation.play();
      else animation?.pause();
    };
    const configure = () => {
      animation?.cancel();
      animation = null;
      if (!motion.matches) {
        animation = track.animate(
          [{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(-50%, 0, 0)" }],
          { duration, iterations: Infinity, easing: "linear" },
        );
        animation.pause();
        animation.currentTime = 0;
      }
      update();
    };
    const measure = ([entry]: ResizeObserverEntry[]) => {
      cycleWidth = Math.max(1, (entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width) / 2);
    };
    const move = (pixels: number) => {
      if (!animation) return;
      const next = Number(animation.currentTime ?? 0) + pixels * duration / cycleWidth;
      animation.currentTime = ((next % duration) + duration) % duration;
    };
    const resume = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => { interacting = false; update(); }, 450);
    };
    const down = (event: PointerEvent) => {
      if (!animation || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      clearTimeout(timer);
      pointer = event.pointerId;
      startX = lastX = event.clientX;
      startY = event.clientY;
      dragging = false;
      interacting = true;
      update();
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      const id = pointer;
      pointer = -1;
      dragging = false;
      delete root.dataset.dragging;
      if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
      resume();
    };
    const lost = (event: PointerEvent) => { if (event.target === root) end(event); };
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      if (!dragging) {
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { end(event); return; }
        if (Math.abs(dx) < 8) return;
        dragging = true;
        root.dataset.dragging = "true";
        root.setPointerCapture(pointer);
      }
      event.preventDefault();
      move(lastX - event.clientX);
      lastX = event.clientX;
    };
    const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") { hovered = true; update(); } };
    const leave = () => { hovered = false; update(); };
    const focus = () => { focused = root.matches(":focus-visible"); update(); };
    const blur = () => { focused = false; update(); };
    const key = (event: KeyboardEvent) => {
      if (!animation || !["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) return;
      event.preventDefault();
      focused = true;
      update();
      if (event.key === "Home") animation.currentTime = 0;
      else move(event.key === "ArrowRight" ? 220 : -220);
    };
    const wheel = (event: WheelEvent) => {
      if (!animation || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      interacting = true;
      update();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientWidth : 1;
      move((event.deltaX || event.deltaY) * unit);
      resume();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    // Only the few marks near the ribbon can contribute visible floating or
    // shadows. Running both decorative loops on all 42 copies also animated
    // 38 off-screen marks while the visitor was dragging the showcase below.
    const decorations = new IntersectionObserver(entries => {
      entries.forEach(entry => { (entry.target as HTMLElement).dataset.logoVisible = String(entry.isIntersecting); });
    }, { root, rootMargin: "0px 60px", threshold: 0 });
    track.querySelectorAll("li").forEach(item => decorations.observe(item));
    const resize = new ResizeObserver(measure);
    configure();
    observer.observe(root);
    resize.observe(track);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", drag);
    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);
    root.addEventListener("lostpointercapture", lost);
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focus", focus);
    root.addEventListener("blur", blur);
    root.addEventListener("keydown", key);
    root.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", configure);
    return () => {
      clearTimeout(timer);
      animation?.cancel();
      observer.disconnect();
      resize.disconnect();
      decorations.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", drag);
      root.removeEventListener("pointerup", end);
      root.removeEventListener("pointercancel", end);
      root.removeEventListener("lostpointercapture", lost);
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focus", focus);
      root.removeEventListener("blur", blur);
      root.removeEventListener("keydown", key);
      root.removeEventListener("wheel", wheel);
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", configure);
    };
  }, []);
  return <div ref={ref} className={className} dir="ltr" role="region" tabIndex={0}
    aria-label="لوگوی برندها؛ برای جابه‌جایی بکشید یا از کلیدهای جهت استفاده کنید">{children}</div>;
}
