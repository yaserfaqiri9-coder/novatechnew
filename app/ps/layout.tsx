import SiteDocument, { siteMetadata } from "@/components/SiteDocument";
export const metadata = siteMetadata("ps-AF");
export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteDocument language="ps-AF">{children}</SiteDocument>;
}
