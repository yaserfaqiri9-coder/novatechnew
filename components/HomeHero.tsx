import Image from "next/image";
import { preload } from "react-dom";
import HeroWave from "@/components/HeroWave";
import styles from "./HomeHero.module.css";

/**
 * Home hero: Novatech's office photo in the existing wave-framed panel.
 * The image stays independent from the visible, server-rendered page heading.
 */
export default function HomeHero() {
  // The client-ribbon heading uses Light in the initial mobile viewport.
  // Discover it with the other critical faces, before its late swap rewraps it.
  preload("/fonts/IRANYekanXFaNum-Light.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <section className={styles.hero} aria-label="تصویر دفتر نواتیک در هرات">
      <div className={styles.container}>
        <div className={styles.media}>
          <div className={styles.frame}>
            <figure className={styles.visual}>
              <Image
                src="/media/novatech-office-hero.webp"
                alt="فضای داخلی دفتر شرکت نواتیک در هرات"
                width={1448}
                height={1086}
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1680px) 1680px, 100vw"
                className={styles.image}
              />
            </figure>
          </div>
          <HeroWave className={styles.wave} />
        </div>

      </div>
    </section>
  );
}
