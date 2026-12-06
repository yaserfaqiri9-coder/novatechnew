import Image from "next/image";
import { productScreenshots } from "@/lib/product-screenshots";
import styles from "./ProductScreenshots.module.css";

export default function ProductScreenshots({ slug }: { slug: string }) {
  const images = productScreenshots[slug];
  if (!images) return null;
  return <section className={styles.section} aria-labelledby={`${slug}-screenshots-title`}>
    <h2 id={`${slug}-screenshots-title`}>تصاویر سیستم</h2>
    <div className={styles.grid}>
      {images.map((image) => <figure key={image.src}>
        <div className={styles.viewport} tabIndex={0} role="region" aria-label={image.alt}>
          <Image {...image} sizes="(min-width: 900px) 500px, 90vw" loading="lazy" unoptimized />
        </div>
        <figcaption><a href={image.src} target="_blank" rel="noopener noreferrer">{image.alt} ↗</a></figcaption>
      </figure>)}
    </div>
  </section>;
}
