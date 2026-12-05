import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("English company and core service pages are canonical, linked, and included in the sitemap", () => {
  const routes = [
    ["app/en/page.tsx", "/en"],
    ["app/en/software-development-afghanistan/page.tsx", "/en/software-development-afghanistan"],
    ["app/en/custom-database-development-afghanistan/page.tsx", "/en/custom-database-development-afghanistan"],
    ["app/en/erp-accounting-software-afghanistan/page.tsx", "/en/erp-accounting-software-afghanistan"],
    ["app/en/website-design-afghanistan/page.tsx", "/en/website-design-afghanistan"],
    ["app/en/case-studies/page.tsx", "/en/case-studies"],
  ];
  const sitemap = read("app/sitemap.ts");
  const helper = read("app/en/_components/EnglishServicePage.tsx");
  for (const [file, path] of routes) {
    assert.ok(read(file).length > 0, `${file} exists`);
    assert.ok(sitemap.includes(`path: "${path}"`), `${path} is in sitemap data`);
    assert.ok(helper.includes(`locale: "en_AF"`), "English metadata uses the English locale");
  }
  assert.match(read("app/en/layout.tsx"), /siteMetadata\("en-AF"\)/);
  assert.match(helper, /serviceSchema\(/);
  assert.match(helper, /faqSchema\(/);
  assert.match(helper, /"@type": "ItemList"/);
});

test("English service pages answer scope and purchasing questions without guarantees", () => {
  const content = read("lib/english-service-pages.ts");
  for (const phrase of ["How is a custom software project priced?", "Can a custom database connect purchasing, stock and accounting?", "Is a custom ERP always better than a general product?", "What should a company compare when ordering a website in Afghanistan?"]) {
    assert.ok(content.includes(phrase), `missing direct answer: ${phrase}`);
  }
  assert.match(content, /There is no fixed price/);
  assert.match(content, /not automatically the right choice/);
  assert.match(content, /no universal price is stated/i);
  assert.doesNotMatch(content, /best company in Afghanistan|guaranteed first place/i);
});

test("English header and footer use English labels and retain honest language labels for Dari-only destinations", () => {
  const header = read("components/Header.tsx");
  const footer = read("components/Footer.tsx");
  const document = read("components/SiteDocument.tsx");
  assert.match(document, /<Header language=\{language\}/);
  assert.match(document, /<Footer language=\{language\}/);
  assert.match(header, /Novatech services/);
  assert.match(header, /Articles \(Dari\)/);
  assert.match(footer, /Graphic design \(Dari page\)/);
  assert.match(footer, /Privacy policy \(Dari\)/);
});

test("fragment guard and font preloads remain in the document without a hand-authored head", () => {
  const source = read("components/SiteDocument.tsx");
  assert.match(source, /preload\("\/fonts\/IRANYekanXFaNum-Regular\.woff2"/);
  assert.match(source, /id="cv-fragment-guard" dangerouslySetInnerHTML/);
  assert.doesNotMatch(source, /<head>/);
});
