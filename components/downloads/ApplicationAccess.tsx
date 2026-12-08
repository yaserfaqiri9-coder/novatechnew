"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import product from "@/components/product/SoftwareProductPage.module.css";
import ui from "@/components/SitePage.module.css";
import styles from "./ApplicationPage.module.css";

// Only explicitly password-protected customer links use this inline control.
// Normal application pages contain a direct download anchor and no form.
export default function ApplicationAccess({ slug }: { slug: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return <form className={styles.stack} onSubmit={async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true); setError("");
    try {
      const endpoint = `/downloads/${slug}/access`;
      const start = await fetch(endpoint, { cache: "no-store" });
      if (!start.ok) throw new Error("این لینک در دسترس نیست.");
      const { csrf } = await start.json();
      const response = await fetch(endpoint, { method: "POST", headers: { "X-CSRF-Token": csrf }, body: new FormData(form) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "دسترسی تأیید نشد؛ دوباره تلاش کنید.");
      router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "دسترسی تأیید نشد."); }
    finally { setBusy(false); }
  }}>
    <label className={ui.cardText} htmlFor="application-password">رمز لینک اختصاصی</label>
    <input className={styles.password} id="application-password" name="password" type="password" maxLength={128} required autoComplete="current-password" />
    {error && <p className={`${ui.cardText} ${styles.error}`} role="alert">{error}</p>}
    <div><button className={product.btn} disabled={busy}>{busy ? "در حال بررسی…" : "دریافت فایل"}</button></div>
  </form>;
}
