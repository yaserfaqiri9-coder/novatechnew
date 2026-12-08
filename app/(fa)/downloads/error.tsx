"use client";
import ui from "@/components/SitePage.module.css";

export default function DownloadError({ reset }: { reset: () => void }) {
  return <section className={`${ui.page} ${ui.hero}`}><div className={ui.container}>
    <h1 className={ui.title}>دریافت اطلاعات اپلیکیشن انجام نشد.</h1>
    <p className={ui.lead}>لطفاً دوباره تلاش کنید.</p>
    <div className={ui.actions}><button className={ui.btnPrimary} onClick={reset}>تلاش دوباره</button></div>
  </div></section>;
}
