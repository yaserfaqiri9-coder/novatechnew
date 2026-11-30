"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import MotionCard from "./MotionCard";
import HeroWave from "../HeroWave";
import { MOTION, TRACK_COPIES } from "./config";
import type { Poster } from "./data";
import styles from "./motion-showcase.module.css";

/**
 * Cinematic poster showcase.
 *
 * The track is a continuously moving strip of posters. Nothing about a poster's
 * appearance is derived from an "active index": every frame each poster is
 * placed on a wrapped axis, its distance to the focal line at the centre of the
 * viewport is measured, and scale, opacity, brightness, lift, shadow and
 * z-index are interpolated from that distance through a smoothstep curve. That
 * is what makes focus hand off continuously instead of snapping, and what makes
 * the loop seamless: a poster that runs off one edge re-enters from the other
 * far outside the clip box, so the wrap point is never on screen.
 *
 * Autoplay runs as transform/opacity keyframes on the browser compositor.
 * Dragging and the inertia after a throw scrub those same animations once per
 * frame, so the focus hand-off stays live under the finger and nothing has to
 * settle after release. When the throw has decayed to autoplay speed, the
 * animations are handed back to the compositor without a change in velocity.
 */

/** ۰۱ … ۱۰, matching the numbering style used by the services section. */
const indexLabel = (index: number) =>
  String(index + 1).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

const buildCards = (posters: Poster[]) =>
  Array.from({ length: TRACK_COPIES }, (_, copy) =>
    posters.map((poster, index) => ({
      poster,
      indexLabel: indexLabel(index),
      copy,
      key: `${copy}-${poster.key}`,
    })),
  ).flat();

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/**
 * `posters` comes from the server (see MotionShowcaseSection): the case-study
 * catalogue it is drawn from stays out of the client bundle.
 */
export default function MotionShowcase({ posters }: { posters: Poster[] }) {
  const cards = useMemo(() => buildCards(posters), [posters]);
  const rootRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const gapProbeRef = useRef<HTMLSpanElement | null>(null);
  const cardRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const root = rootRef.current;
    if (!viewport || !root || cards.length === 0) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const duration = cards.length * MOTION.secondsPerCard * 1000;
    let animations: Animation[] = [];
    let width = 0;
    let height = 0;
    let pitch = 0;
    let inView = false;
    let started = false;
    let preparing = false;
    let disposed = false;
    let focused = false;
    let timer = 0;
    let dragFrame = 0;
    let dragPhase = 0;
    let dragOffset = 0;
    let coastFrame = 0;
    let coastTime = 0;
    let autoRate = 1;
    let pointer = -1;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTime = 0;
    let distance = 0;
    let velocity = 0;
    let pressed: HTMLAnchorElement | null = null;
    const epoch = duration * 1024;
    let phase = epoch;
    const wrap = (value: number, span: number) => ((value % span) + span) % span;
    const currentTime = () => Number(animations[0]?.currentTime ?? phase);
    const seek = (time: number) => {
      phase = wrap(time, duration) + epoch;
      animations.forEach(animation => { animation.currentTime = phase; });
    };
    // Milliseconds of animation time per pixel of travel.
    const msPerPx = () => MOTION.secondsPerCard * 1000 / pitch;
    const stopInertia = () => {
      if (coastFrame) { cancelAnimationFrame(coastFrame); coastFrame = 0; }
    };
    const pause = () => { stopInertia(); animations.forEach(animation => animation.pause()); };
    const play = () => {
      if (!started || !inView || disposed || document.hidden || reduced.matches || focused || pointer !== -1 || coastFrame) return;
      animations.forEach(animation => {
        if (animation.playbackRate !== autoRate) animation.playbackRate = autoRate;
        animation.play();
      });
    };

    // Transform and opacity keyframes run on the compositor. Only resize and
    // direct manipulation touch their timing; autoplay never rewrites the DOM.
    const measure = () => {
      const first = cardRefs.current[0];
      const probe = gapProbeRef.current;
      if (!first || !probe || reduced.matches) return;
      const nextWidth = first.offsetWidth;
      const nextHeight = first.offsetHeight;
      const nextPitch = nextWidth + probe.getBoundingClientRect().width;
      if (!nextWidth || !nextHeight || (animations.length && nextWidth === width && nextHeight === height && nextPitch === pitch)) return;
      phase = currentTime();
      animations.forEach(animation => animation.cancel());
      width = nextWidth;
      height = nextHeight;
      pitch = nextPitch;
      const total = pitch * cards.length;
      const half = total / 2;
      const maxDistance = pitch * MOTION.falloff;
      // 16 samples per pitch: the piecewise-linear approximation of the
      // smoothstep is fine enough that scale never visibly changes pace.
      const focusSamples = Math.ceil(MOTION.falloff * 2 * 16);
      const state = (index: number, offset: number): Keyframe => {
        let x = wrap(index * pitch - offset * total + half, total) - half;
        if (Math.abs(x + half) < 0.000001) x = half;
        const focus = 1 - clamp01(Math.abs(x) / maxDistance);
        const eased = focus * focus * (3 - 2 * focus);
        const scale = lerp(MOTION.scale.min, MOTION.scale.max, eased);
        return {
          offset,
          transform: `translate3d(${x - width / 2}px, ${-height / 2 - MOTION.lift * eased}px, 0) scale(${scale})`,
          opacity: lerp(MOTION.opacity.min, MOTION.opacity.max, eased),
        };
      };
      animations = cardRefs.current.flatMap((card, index) => {
        if (!card) return [];
        const seam = wrap(index * pitch + half, total) / total;
        // Far from the focal band, x is linear and all other properties are
        // constant. Sampling the entire 20-card axis produced 6,400 keyframes
        // even though only this small band needs interpolation.
        const offsets = [0, 1, ...Array.from({ length: focusSamples + 1 }, (_, sample) => {
          const x = -maxDistance + sample / focusSamples * maxDistance * 2;
          return wrap(index * pitch - x, total) / total;
        })];
        // The wrap is instantaneous and far outside the viewport, never a
        // reverse journey across the visible cards at the end of a cycle.
        if (seam > 0 && seam < 1) offsets.push(seam - 0.0000001, seam);
        if (seam === 0) offsets.push(1 - 0.0000001);
        const frames = [...new Set(offsets)].sort((a, b) => a - b).map(offset => state(index, offset));
        const animation = card.animate(frames, { duration, iterations: Infinity, easing: "linear" });
        animation.pause();
        animation.currentTime = phase;
        return [animation];
      });
      viewport.dataset.motionReady = "true";
      if (started) play();
    };
    const start = () => {
      if (disposed || started || reduced.matches) return;
      measure();
      if (!animations.length) return;
      started = true;
      setRevealed(true);
      play();
    };
    const prepare = () => {
      if (preparing || reduced.matches) return;
      preparing = true;
      // Decode both copies before they enter the strip: lazy decoding a poster
      // just as it becomes visible can interrupt an otherwise steady loop.
      const images = Array.from(viewport.querySelectorAll<HTMLImageElement>("img"));
      const ready = images.map(image => { image.loading = "eager"; return image.decode().catch(() => {}); });
      timer = window.setTimeout(start, MOTION.imageTimeoutMs);
      void Promise.allSettled(ready).then(() => { if (!disposed) { clearTimeout(timer); start(); } });
    };
    const flushDrag = () => {
      dragFrame = 0;
      seek(dragPhase - dragOffset * msPerPx());
    };
    // Inertia: the throw velocity decays exponentially towards autoplay speed
    // in the same direction, scrubbing the card clocks once per frame. Once the
    // two are indistinguishable the compositor takes over at exactly that pace.
    const coast = (initial: number) => {
      const target = Math.sign(initial) * pitch / MOTION.secondsPerCard;
      let speed = initial;
      let previous = performance.now();
      coastTime = currentTime();
      const step = (now: number) => {
        const elapsed = Math.max(0, Math.min(now - previous, 50)) / 1000;
        previous = now;
        speed = target + (speed - target) * Math.exp(-elapsed / MOTION.resumeTau);
        coastTime -= speed * elapsed * msPerPx();
        seek(coastTime);
        if (disposed) return;
        if (Math.abs(speed - target) < 4) { coastFrame = 0; play(); return; }
        coastFrame = requestAnimationFrame(step);
      };
      coastFrame = requestAnimationFrame(step);
    };
    const engage = () => {
      pause();
      dragPhase = currentTime();
      dragOffset = 0;
    };
    const down = (event: PointerEvent) => {
      if (!started || reduced.matches || !event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
      pointer = event.pointerId;
      // A mouse grabs the strip at once, and so does a finger that catches a
      // throw still coasting. Otherwise a finger only stops the strip once the
      // gesture is clearly horizontal, so scrolling the page never stalls it.
      dragging = event.pointerType === "mouse" || coastFrame !== 0;
      if (dragging) engage();
      startX = lastX = event.clientX;
      startY = event.clientY;
      lastTime = event.timeStamp;
      distance = velocity = 0;
      pressed = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[data-poster-copy]") ?? null;
      viewport.setPointerCapture(pointer);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer || !pitch) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!dragging) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > MOTION.touchEngage) { cancel(event); return; }
        if (Math.abs(dx) < MOTION.touchEngage) return;
        dragging = true;
        engage();
        startX = lastX = event.clientX;
        lastTime = event.timeStamp;
        distance = MOTION.touchEngage;
      }
      event.preventDefault();
      viewport.classList.add(styles.dragging);
      distance = Math.max(distance, Math.abs(event.clientX - startX));
      dragOffset = event.clientX - startX;
      const elapsed = event.timeStamp - lastTime;
      if (elapsed > 0) {
        const sample = (event.clientX - lastX) / elapsed * 1000;
        const blend = 1 - Math.exp(-elapsed / 45);
        velocity += (sample - velocity) * blend;
      }
      lastX = event.clientX;
      lastTime = event.timeStamp;
      if (!dragFrame) dragFrame = requestAnimationFrame(flushDrag);
    };
    const release = (event: PointerEvent, cancelled: boolean) => {
      if (event.pointerId !== pointer) return;
      const tapped = pressed;
      pressed = null;
      const wasEngaged = dragging;
      const wasDragged = dragging && distance > MOTION.dragThreshold;
      const id = pointer;
      pointer = -1;
      dragging = false;
      viewport.classList.remove(styles.dragging);
      if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
      cancelAnimationFrame(dragFrame);
      if (wasEngaged) flushDrag();
      dragOffset = 0;
      if (wasDragged && !cancelled && inView && !focused && event.timeStamp - lastTime < 90 && Math.abs(velocity) > 80) {
        // Autoplay resumes in the direction the visitor threw the strip.
        autoRate = velocity < 0 ? 1 : -1;
        coast(Math.sign(velocity) * Math.min(Math.abs(velocity), 1800));
      } else play();
      if (tapped && !cancelled && !wasDragged) tapped.click();
    };
    const end = (event: PointerEvent) => release(event, false);
    const cancel = (event: PointerEvent) => release(event, true);
    const lost = (event: PointerEvent) => { if (event.target === viewport) cancel(event); };
    const click = (event: MouseEvent) => {
      if (distance > MOTION.dragThreshold) { event.preventDefault(); event.stopPropagation(); distance = 0; }
    };
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLAnchorElement;
      const index = cardRefs.current.indexOf(target);
      if (index < 0 || reduced.matches || !target.matches(":focus-visible")) return;
      focused = true;
      pause();
      cancelAnimationFrame(dragFrame);
      dragFrame = 0;
      dragOffset = 0;
      seek(index * MOTION.secondsPerCard * 1000);
    };
    const blur = (event: FocusEvent) => {
      if (viewport.contains(event.relatedTarget as Node | null)) return;
      focused = false;
      play();
    };
    const visibility = () => { if (document.hidden) pause(); else play(); };
    const motionChange = () => {
      if (reduced.matches) {
        pause();
        cancelAnimationFrame(dragFrame);
        dragFrame = 0;
        dragOffset = 0;
        phase = currentTime();
        animations.forEach(animation => animation.cancel());
        animations = [];
        started = preparing = false;
        delete viewport.dataset.motionReady;
      } else if (inView) prepare();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) { prepare(); play(); } else pause();
    }, { rootMargin: "400px 0px" });
    const resize = new ResizeObserver(() => { if (started) measure(); });
    observer.observe(root);
    resize.observe(viewport);
    if (cardRefs.current[0]) resize.observe(cardRefs.current[0]);
    viewport.addEventListener("pointerdown", down);
    viewport.addEventListener("pointermove", move);
    viewport.addEventListener("pointerup", end);
    viewport.addEventListener("pointercancel", cancel);
    viewport.addEventListener("lostpointercapture", lost);
    viewport.addEventListener("click", click, true);
    viewport.addEventListener("focusin", focus);
    viewport.addEventListener("focusout", blur);
    document.addEventListener("visibilitychange", visibility);
    reduced.addEventListener("change", motionChange);
    return () => {
      disposed = true;
      clearTimeout(timer);
      pause();
      animations.forEach(animation => animation.cancel());
      cancelAnimationFrame(dragFrame);
      delete viewport.dataset.motionReady;
      observer.disconnect();
      resize.disconnect();
      viewport.removeEventListener("pointerdown", down);
      viewport.removeEventListener("pointermove", move);
      viewport.removeEventListener("pointerup", end);
      viewport.removeEventListener("pointercancel", cancel);
      viewport.removeEventListener("lostpointercapture", lost);
      viewport.removeEventListener("click", click, true);
      viewport.removeEventListener("focusin", focus);
      viewport.removeEventListener("focusout", blur);
      document.removeEventListener("visibilitychange", visibility);
      reduced.removeEventListener("change", motionChange);
    };
  }, [cards]);

  return (
    <section
      ref={rootRef}
      className={`${styles.section} defer-render`}
      aria-labelledby="motion-showcase-title"
    >
      <HeroWave palette="legacy" className={styles.waveTop} background="#050033" />
      <div className={`${styles.surface} brand-gloss`}>
      <div className={`${styles.inner} ${revealed ? styles.revealed : ""}`}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowMark} aria-hidden="true" />
            نواتیک / خدمات منتخب
          </p>
          <h2 id="motion-showcase-title" className={styles.title}>
            <span className="heavy">آنچه</span>{" "}
            <span className="light">ساخته‌ایم</span>
          </h2>
        </header>

        <div ref={viewportRef} className={styles.viewport}>
          {/* Measured rather than parsed: a clamp() inside a custom property is
              not resolved by getComputedStyle, but a laid-out box always is. */}
          <span
            ref={gapProbeRef}
            className={styles.gapProbe}
            aria-hidden="true"
          />

          <div
            className={styles.track}
            style={{ animationDuration: `${MOTION.secondsPerCard * posters.length}s` }}
          >
            {cards.map((card, index) => (
              <MotionCard
                key={card.key}
                poster={card.poster}
                indexLabel={card.indexLabel}
                duplicate={card.copy > 0}
                registerRef={(element) => {
                  cardRefs.current[index] = element;
                }}
              />
            ))}
          </div>
        </div>

        <p className={styles.caption}>
          ده نرم افزار نواتیک، از نفت و گاز و حسابداری تا کارگو و گدام و
          سوپرمارکت، رستورانت، پمپ استیشن و حضور و غیاب.
        </p>
      </div>
      <HeroWave palette="legacy" className={styles.waveBottom} background="#ffffff" />
      </div>
    </section>
  );
}
