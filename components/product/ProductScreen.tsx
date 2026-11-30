import { ArrowLeft } from "lucide-react";
import ProductIcon from "./ProductIcon";
import type { ProductHero } from "@/lib/product-heroes";
import styles from "./SoftwareProductPage.module.css";

/**
 * The product screen shown inside the hero device. Same primitives as the
 * approved design: header, tabs, list rows with a state, optional stat tiles and
 * a footer with the one action that matters. Sample values, as in the mockups.
 */
export default function ProductScreen({ screen }: { screen: ProductHero["screen"] }) {
  return (
    <div className={styles.screen}>
      <span className={styles.cam} aria-hidden="true" />

      <div className={styles.scrHead}>
        <span className={styles.back} aria-hidden="true">›</span>
        <span className={styles.scrTitle}>
          <b>{screen.title}</b>
          <span>{screen.subtitle}</span>
        </span>
        {screen.status && <span className={styles.open}>{screen.status}</span>}
      </div>

      {screen.tabs && (
        <div className={styles.scrTabs} aria-hidden="true">
          {screen.tabs.map((tab, index) => (
            <span key={tab} className={index === 0 ? styles.on : undefined}>{tab}</span>
          ))}
        </div>
      )}

      <div className={styles.scrBody}>
        {screen.rows.map((row) => (
          <div
            key={`${row.title}-${row.sub}`}
            className={`${styles.listRow} ${row.tone ? styles[row.tone] : ""}`}
          >
            <span className={styles.lrIcon} aria-hidden="true">
              <ProductIcon name={row.icon} size={12} />
            </span>
            <span className={styles.lrMain}>
              <b>{row.title}</b>
              <span>{row.sub}</span>
            </span>
            {row.value && <span className={styles.lrVal}>{row.value}</span>}
          </div>
        ))}

        {screen.stats && (
          <div className={styles.statTiles} aria-hidden="true">
            {screen.stats.map((stat) => (
              <span key={stat.label}>
                <b>{stat.value}</b>
                <small>{stat.label}</small>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={styles.totalBar}>
        <div className={styles.brow}>
          <span>{screen.footer.label}</span>
          <b>{screen.footer.value}</b>
        </div>
        <div className={styles.send}>
          {screen.footer.cta}
          <ArrowLeft size={11} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
