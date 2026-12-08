import "server-only";
import { cookies } from "next/headers";

export type DownloadApplication = {
  slug: string;
  name: string;
  version: string;
  description: string;
  channel: "trial" | "final";
  bytes: number;
  release_date: string;
  sha256: string;
  logo: boolean;
  requires_password: boolean;
  unlocked: boolean;
};

// Fixed loopback origin: never trust a user-provided URL or Host header here.
const origin = "http://127.0.0.1:4198";

export async function downloadApplications(): Promise<DownloadApplication[]> {
  const response = await fetch(`${origin}/internal/downloads`, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("Download catalogue unavailable");
  return (await response.json()).applications;
}

export async function downloadApplication(slug: string): Promise<DownloadApplication | null> {
  if (!/^[a-z0-9][a-z0-9-]{2,79}$/.test(slug)) return null;
  const cookie = (await cookies()).get("novatech_downloads");
  const response = await fetch(`${origin}/internal/downloads/${slug}`, {
    cache: "no-store",
    headers: cookie ? { Cookie: `novatech_downloads=${cookie.value}` } : {},
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Application unavailable");
  return response.json();
}
