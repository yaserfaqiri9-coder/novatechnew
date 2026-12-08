import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApplicationPage } from "@/components/downloads/ApplicationPage";
import { downloadApplication } from "@/lib/download-applications";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const app = await downloadApplication(slug);
  return {
    title: app ? `${app.name} | دانلود اپلیکیشن` : "دریافت اپلیکیشن",
    description: app?.description || undefined,
    robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  };
}

export default async function AppDownloadPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const application = await downloadApplication(slug);
  if (!application) notFound();
  return <ApplicationPage application={application} />;
}
