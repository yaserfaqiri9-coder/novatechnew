import SiteDocument, { siteMetadata } from "@/components/SiteDocument";
export const metadata = siteMetadata("en-AF");
export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteDocument language="en-AF">{children}</SiteDocument>;
}
