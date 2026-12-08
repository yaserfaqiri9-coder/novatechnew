import type { Metadata } from "next";
import { DownloadsIndex } from "@/components/downloads/ApplicationPage";
import { downloadApplications } from "@/lib/download-applications";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "اپلیکیشن‌ها و دانلود",
  description: "معرفی و دریافت نسخه منتشرشده اپلیکیشن‌ها از نواتیک.",
  alternates: { canonical: "https://novatechsoft.com/downloads" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function DownloadsPage() {
  return <DownloadsIndex applications={await downloadApplications()} />;
}
