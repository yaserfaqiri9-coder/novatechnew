import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("related articles rotate within a topic so no article is linked only from /blog", () => {
  const page = read("app/(fa)/blog/[slug]/page.tsx");
  assert.match(page, /\.\.\.sameTopic\.slice\(position \+ 1\),\s*\.\.\.sameTopic\.slice\(0, position\),/);
  // Mashal has more than four articles; with a fixed "first three" pick the
  // later ones would get no article-to-article link.
  const articles = read("lib/blog-content.ts");
  const mashalArticles = articles.match(/relatedService: "oil-and-gas-software"/g) ?? [];
  assert.ok(mashalArticles.length > 4, "the rotation matters only while a topic has more than four articles");
});
