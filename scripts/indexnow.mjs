#!/usr/bin/env node
/** Post-publication only. Compare editorial HTML, never build IDs or lastmod. */
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ORIGIN = "https://novatechsoft.com";
export const KEY = "novatech-3a0c267c758a4cb6a968ad2698785d12";
const endpoint = "https://api.indexnow.org/indexnow";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");

export function fingerprint(html) {
  // Exclude RSC payloads, chunk URLs, CSS class hashes, nonces and preloads.
  // Preserve visible content, heading structure, metadata, links and JSON-LD.
  const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => JSON.parse(m[1]));
  const clean = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const text = decode(clean.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  const headings = [...clean.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => [m[1], decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()]);
  const attributes = [...clean.matchAll(/<(a|img|meta|link)\b[^>]*>/gi)].flatMap(([tag, type]) => {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)=["']([^"']*)["']/g)].map((m) => [m[1].toLowerCase(), decode(m[2])]));
    if (type.toLowerCase() === "meta") return [[attrs.name ?? attrs.property, attrs.content]];
    if (type.toLowerCase() === "link") return attrs.rel === "canonical" || attrs.rel === "alternate" ? [[attrs.rel, attrs.href, attrs.hreflang]] : [];
    if (type.toLowerCase() === "a") return [["a", attrs.href]];
    return [["img", attrs.src, attrs.alt]];
  });
  return createHash("sha256").update(JSON.stringify({ text, headings, attributes, schemas })).digest("hex");
}

export function sitemapUrls(xml) {
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  if (!urls.length || new Set(urls).size !== urls.length) throw new Error("Empty or duplicate sitemap");
  for (const value of urls) {
    const url = new URL(value);
    if (url.origin !== ORIGIN || url.search || url.hash || url.pathname.startsWith("/api/")) throw new Error(`Not a public canonical URL: ${value}`);
  }
  return urls;
}

async function get(url, request) {
  const response = await request(url, { redirect: "error", signal: AbortSignal.timeout(30000), headers: { "User-Agent": "Novatech-Publication-Check/1.0" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

export async function capture(base, request = fetch) {
  const origin = new URL(base).origin;
  const urls = sitemapUrls(await get(`${origin}/sitemap.xml`, request));
  const pages = {};
  for (const url of urls) {
    const html = await get(`${origin}${new URL(url).pathname}`, request);
    if (/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) throw new Error(`Noindex page in sitemap: ${url}`);
    const canonical = [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]))).find((attrs) => attrs.rel === "canonical")?.href;
    if (!canonical || new URL(canonical).href !== new URL(url).href || !/<h1\b/i.test(html)) throw new Error(`Missing canonical or initial HTML heading: ${url}`);
    pages[url] = fingerprint(html);
  }
  return { version: 1, origin: ORIGIN, pages };
}

export function changedUrls(before, candidate) {
  for (const manifest of [before, candidate]) {
    if (manifest.version !== 1 || manifest.origin !== ORIGIN || !manifest.pages || !Object.keys(manifest.pages).length) throw new Error("Invalid snapshot; capture a real baseline first");
    for (const [url, hash] of Object.entries(manifest.pages)) {
      sitemapUrls(`<loc>${url}</loc>`);
      if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error("Invalid fingerprint");
    }
  }
  return Object.keys(candidate.pages).filter((url) => before.pages[url] !== candidate.pages[url]);
}

export async function submit({ before, candidate, published, state = { pages: {} }, request = fetch }) {
  const changed = changedUrls(before, candidate);
  // Verify ALL candidate pages against the actual public release. A stale CDN
  // response, failed release or rollback must never trigger a notification.
  for (const [url, hash] of Object.entries(candidate.pages)) {
    if (published.pages[url] !== hash) throw new Error(`Published content differs from candidate: ${url}`);
  }
  const pending = changed.filter((url) => state.pages[url] !== candidate.pages[url]);
  if (!pending.length) return { submitted: [], state };
  const keyBody = await get(`${ORIGIN}/${KEY}.txt`, request);
  if (keyBody.trim() !== KEY) throw new Error("Published IndexNow key does not match");
  const next = { ...state, pages: { ...state.pages } };
  for (let offset = 0; offset < pending.length; offset += 10000) {
    const batch = pending.slice(offset, offset + 10000);
    const response = await request(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({ host: new URL(ORIGIN).host, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList: batch }),
    });
    if (![200, 202].includes(response.status)) throw new Error(`IndexNow HTTP ${response.status}; retain snapshots and retry`);
    for (const url of batch) next.pages[url] = candidate.pages[url];
  }
  return { submitted: pending, state: next };
}

async function save(path, data) {
  await mkdir(dirname(resolve(path)), { recursive: true });
  await writeFile(path, JSON.stringify(data, null, 2) + "\n");
}

async function main() {
  const [mode, ...args] = process.argv.slice(2);
  const options = Object.fromEntries(args.reduce((pairs, value, index) => index % 2 ? pairs : [...pairs, [value.replace(/^--/, ""), args[index + 1]]], []));
  if (mode === "capture" && options.base && options.output) {
    const result = await capture(options.base);
    await save(options.output, result);
    console.log(`Captured ${Object.keys(result.pages).length} public pages`);
    return;
  }
  if (mode !== "submit" || !options.before || !options.candidate || !options.state) throw new Error("Use capture --base URL --output FILE, or submit --before FILE --candidate FILE --state FILE");
  const load = async (path) => JSON.parse(await readFile(path, "utf8"));
  let state = { pages: {} };
  try { state = await load(options.state); } catch (error) { if (error.code !== "ENOENT") throw error; }
  const result = await submit({ before: await load(options.before), candidate: await load(options.candidate), published: await capture(ORIGIN), state });
  await save(options.state, result.state);
  console.log(`IndexNow accepted ${result.submitted.length} changed URLs (receipt, not an indexing guarantee)`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((error) => { console.error(error.message); process.exitCode = 1; });
