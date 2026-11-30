"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { isMashalRoute } from "@/lib/mashal-paths";
import { softwareProductPaths } from "@/lib/software-product-paths";

/**
 * The footer's web-design and SEO banners advertise another service. On a
 * product page they sit right under the demo form and pull the visitor away
 * from it, so product pages leave them out.
 */
export default function FooterBanners({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (isMashalRoute(path) || softwareProductPaths.includes(path)) return null;
  return <>{children}</>;
}
