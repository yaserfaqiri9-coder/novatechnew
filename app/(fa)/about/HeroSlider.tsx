"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";

import styles from "./About.module.css";

export type HeroSlide = {
  src: string;
  alt: string;
  /** CSS object-position, so each photo keeps its subject inside the wide frame. */
  position?: string;
};

const INTERVAL = 3500;

/**
 * The about-page hero photo as a slow crossfade between office photos. Same frame
 * as the single photo it replaced; controls sit top-left so the stats bar that
 * overlaps the bottom edge never covers them. On phones the caption and the
 * controls leave the photo for a row above it, so the photo stays clear.
 */
export default function HeroSlider({ slides, caption }: { slides: HeroSlide[]; caption: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [index, paused, count]);

  const go = (next: number) => setIndex((next + count) % count);
  const label = (n: number) => (n + 1).toLocaleString("fa-AF");

  return (
    <figure
      className={styles.heroFigure}
      aria-roledescription="carousel"
      aria-label="تصاویر دفتر نواتیک"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.heroFrame}>
      {slides.map((slide, i) => (
        <div
          key={slide.src}
          className={styles.heroSlide}
          data-active={i === index}
          role="group"
          aria-roledescription="slide"
          aria-label={`${label(i)} از ${label(count - 1)}`}
          aria-hidden={i !== index}
        >
          <Image
            src={slide.src}
            alt={slide.alt}
            fill
            priority={i === 0}
            sizes="(min-width: 1240px) 1200px, 100vw"
            style={slide.position ? { objectPosition: slide.position } : undefined}
          />
        </div>
      ))}
      </div>

      <figcaption className={styles.heroCaption}>
        <MapPin size={15} aria-hidden="true" />
        {caption}
      </figcaption>

      {count > 1 && (
        <div className={styles.heroControls}>
          <button type="button" onClick={() => go(index - 1)} aria-label="عکس قبلی">
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <div className={styles.heroDots}>
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                data-active={i === index}
                aria-current={i === index}
                aria-label={`عکس ${label(i)}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="عکس بعدی">
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </figure>
  );
}
