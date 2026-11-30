"use client";

import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { Check, Circle } from "lucide-react";

import styles from "./SoftwareProductPage.module.css";

export type FeatureTab = { title: string; icon: ReactNode; summary: string; points: string[] };

function subscribeViewport(callback: () => void) {
  const query = matchMedia("(max-width: 799px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const isMobileViewport = () => matchMedia("(max-width: 799px)").matches;

/**
 * Vertical feature tabs. Every panel is rendered into the HTML and only the
 * inactive ones are `hidden`, so all feature text stays crawlable and
 * find-in-page works before hydration.
 */
export default function ProductFeatureTabs({ tabs, label }: { tabs: FeatureTab[]; label: string }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const mobile = useSyncExternalStore(subscribeViewport, isMobileViewport, () => false);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // RTL: the visual "next" tab is below, so arrow keys follow the vertical list.
    const step = event.key === "ArrowDown" || event.key === "ArrowLeft" ? 1 : event.key === "ArrowUp" || event.key === "ArrowRight" ? -1 : 0;
    if (!step && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (active + step + tabs.length) % tabs.length;
    setActive(next);
    buttons.current[next]?.focus();
  }

  return (
    <div className={styles.tabs}>
      <div className={styles.tabList} role="tablist" aria-label="بخش‌های نرم‌افزار" aria-orientation={mobile ? "horizontal" : "vertical"} onKeyDown={onKeyDown}>
        {tabs.map((tab, index) => (
          <button
            key={tab.title}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${baseId}-panel-${index}`}
            tabIndex={index === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(index)}
          >
            <Circle className={styles.tabDot} size={15} aria-hidden="true" />
            {tab.title}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div
          key={tab.title}
          role="tabpanel"
          id={`${baseId}-panel-${index}`}
          aria-labelledby={`${baseId}-tab-${index}`}
          hidden={index !== active}
          className={styles.tabPanel}
        >
          <div className={styles.windowBar} aria-hidden="true"><i /><i /><i /><span>{label}</span></div>
          <div className={styles.windowBody}>
            <div className={styles.previewHeading}><span className={styles.panelIcon} aria-hidden="true">{tab.icon}</span><h3>{tab.title}</h3></div>
            <p>{tab.summary}</p>
            <ul className={styles.checkGrid}>
              {tab.points.map((point) => (
                <li key={point}>
                  <Check aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
