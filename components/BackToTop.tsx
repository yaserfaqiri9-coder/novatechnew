"use client";

import { ArrowUp } from "lucide-react";
import styles from "./Footer.module.css";

export default function BackToTop() {
  return (
    <a href="#page-top" className={styles.toTop} aria-label="بازگشت به بالای صفحه" onClick={(event) => {
      event.preventDefault();
      document.getElementById("page-top")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }}>
      <ArrowUp size={16} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
}
