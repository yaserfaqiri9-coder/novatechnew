import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import AppreciationEvidence from "@/components/appreciations/AppreciationEvidence";
import { standaloneAppreciations } from "@/lib/client-appreciations";
import { appreciationImageSchema } from "@/lib/appreciation-schema";
import { buildMetadata } from "@/lib/metadata";
import { breadcrumbSchema, graph, webPageSchema } from "@/lib/seo";
import launchStyles from "@/components/launches/Launches.module.css";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return standaloneAppreciations.map(({ id }) => ({ id })); }
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const document = standaloneAppreciations.find((item) => item.id === id);
  if (!document) notFound();
  const description = `${document.subject} تصویر سند اصلی و متن بخش‌های خوانای تقدیرنامه در این صفحه آمده است.`;
  return buildMetadata({ title: `تقدیرنامه ${document.issuerName}`, description, path: `/client-appreciations/${id}`, image: document.originalImage, imageAlt: document.alt, imageWidth: 1400, imageHeight: 1400 });
}
export default async function AppreciationPage({ params }: Props) {
  const { id } = await params;
  const document = standaloneAppreciations.find((item) => item.id === id);
  if (!document) notFound();
  const path = `/client-appreciations/${id}`;
  const image = appreciationImageSchema(document);
  const description = `${document.subject} تصویر سند اصلی و متن بخش‌های خوانای تقدیرنامه در این صفحه آمده است.`;
  return <>
    <JsonLd data={graph({ ...webPageSchema({ path, name: `تقدیرنامه ${document.issuerName}`, description }), primaryImageOfPage: { "@id": image["@id"] }, mainEntity: { "@id": image["@id"] } }, image,
      breadcrumbSchema([{ name: "صفحه اصلی", path: "/" }, { name: "تقدیرنامه‌های مشتریان", path: "/client-appreciations" }, { name: document.issuerName, path }]),
    )} />
    <div className={launchStyles.page} dir="rtl"><div className={launchStyles.inner}>
      <nav className={launchStyles.breadcrumb} aria-label="مسیر صفحه"><Link href="/">صفحه اصلی</Link><span aria-hidden="true">/</span><Link href="/client-appreciations">تقدیرنامه‌های مشتریان</Link><span aria-hidden="true">/</span><span aria-current="page">{document.issuerName}</span></nav>
      <header className={launchStyles.pageHeader}><span className={launchStyles.eyebrow}>اسناد همکاری</span><h1>تقدیرنامه {document.issuerName}</h1><p>{document.subject}</p></header>
      <AppreciationEvidence document={document} />
    </div></div>
  </>;
}
