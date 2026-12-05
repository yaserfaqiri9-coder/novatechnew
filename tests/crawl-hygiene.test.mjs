import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("www host is redirected to the canonical origin with a 301", () => {
  const config = read("next.config.ts");
  // The host value is a regex: every dot is escaped so look-alike hosts do not match.
  assert.ok(
    config.includes('value: `www\\\\.${SITE_HOST.replace(/\\./g, "\\\\.")}`'),
    "the www host pattern must escape every dot",
  );
  assert.match(config, /destination: `\$\{SITE_ORIGIN\}\/:path\*`,\s*statusCode: 301/);
  assert.match(config, /process\.env\.NEXT_PUBLIC_SITE_URL \?\? "https:\/\/novatechsoft\.com"/);
});

test("HSTS is sent on every response, without preload", () => {
  const config = read("next.config.ts");
  const hsts = config.match(/"Strict-Transport-Security", value: "([^"]+)"/);
  assert.ok(hsts, "HSTS must be sent on every response");
  assert.match(hsts[1], /^max-age=63072000; includeSubDomains$/);
  // Preloading is a one-way decision the owner must make; it must not be added silently.
  assert.ok(!hsts[1].includes("preload"), "HSTS preload must stay off until the owner asks for it");
});

test("unmatched URLs get the site's own Persian 404", () => {
  // No root layout exists (each page lives in a route group), so without
  // global-not-found Next answers with its built-in English page.
  assert.match(read("next.config.ts"), /globalNotFound: true/);
  const page = read("app/global-not-found.tsx");
  assert.match(page, /<html lang="fa-AF" dir="rtl">/);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  // The title comes from the metadata export, not a literal <title> element.
  assert.match(page, /title: `صفحه پیدا نشد \| \$\{companyInfo\.brandName\}`/);
  assert.ok(!existsSync("app/not-found.tsx"), "a root not-found would need a root layout that does not exist");
});

test("llms.txt publishes the facts an answer engine needs, and no claims", () => {
  const route = read("app/llms.txt/route.ts");
  for (const section of ["## Key facts", "## Contact", "## Products", "## Services"]) {
    assert.ok(route.includes(`"${section}"`), `${section} must exist in llms.txt`);
  }
  assert.match(route, /no published price list/);
});

test("the retired multi-megabyte media files stay out of the deploy", () => {
  // Each was referenced only from a design note or a render script, never from
  // a page, and together they were 9 MB of the 31 MB in public/.
  for (const path of [
    "public/media/new-reference-home.mp4",
    "public/media/mockup-hero.mp4",
    "public/media/mockup-hero.webm",
    "public/images/contact-reference/Comp-3.mp4",
    "public/images/logomoon/video-pattern.gif",
  ]) {
    assert.ok(!existsSync(path), `${path} must not be shipped`);
  }
});

test("every service page has an h2 before its first h3", () => {
  // The product layout opened with three h3 steps directly under the h1.
  const product = read("components/product/SoftwareProductPage.tsx");
  const stepsIndex = product.indexOf('id="product-steps-title"');
  const firstH3 = product.indexOf("<h3>");
  assert.ok(stepsIndex > -1, "the hidden h2 must exist");
  assert.ok(stepsIndex < firstH3, "the h2 must come before the first h3");
});

test("the home page states who the company is in text", () => {
  const home = read("app/(fa)/HomeClient.tsx");
  assert.match(home, /import HomeAbout from "@\/components\/HomeAbout"/);
  assert.match(home, /<HomeAbout \/>/);
  assert.ok(statSync("components/HomeAbout.tsx").size > 0);
});

test("related articles rotate within a topic so no article is linked only from /blog", () => {
  const page = read("app/(fa)/blog/[slug]/page.tsx");
  assert.match(page, /\.\.\.sameTopic\.slice\(position \+ 1\),\s*\.\.\.sameTopic\.slice\(0, position\),/);
  // Mashal has more than four articles; with a fixed "first three" pick the
  // later ones would get no article-to-article link.
  const articles = read("lib/blog-content.ts");
  const mashalArticles = articles.match(/relatedService: "oil-and-gas-software"/g) ?? [];
  assert.ok(mashalArticles.length > 4, "the rotation matters only while a topic has more than four articles");
});
