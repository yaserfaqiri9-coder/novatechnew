import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const textExtensions = new Set([
  ".cjs", ".css", ".html", ".js", ".json", ".jsx", ".md", ".mdx", ".mjs",
  ".scss", ".ts", ".tsx", ".txt", ".xml", ".yaml", ".yml",
]);
const ignoredDirectories = new Set([
  ".git", ".next", ".freebuff", "backups", "node_modules", "qa-artifacts", "screenshots",
]);
const mojibake = new RegExp(
  String.raw`(?:[\u00c2\u00c3\u00d8-\u00db\u00dd\u00de\u00e2][\u0080-\u00ff])`,
);

function sourceFiles(directory = root) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      return ignoredDirectories.has(entry.name) ? [] : sourceFiles(join(directory, entry.name));
    }
    if (!entry.isFile()) return [];
    const path = join(directory, entry.name);
    return textExtensions.has(path.slice(path.lastIndexOf(".")).toLowerCase()) ? [path] : [];
  });
}

test("project text files are valid UTF-8 and contain no common mojibake or question-mark loss", () => {
  const failures = [];
  for (const path of sourceFiles()) {
    const name = relative(root, path).replaceAll("\\", "/");
    let content;
    try {
      content = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(path));
    } catch {
      failures.push(`${name}: invalid UTF-8`);
      continue;
    }
    if (/\uFFFD/.test(content)) failures.push(`${name}: Unicode replacement character`);
    if (/\?{3,}/.test(content)) failures.push(`${name}: repeated question marks`);
    if (mojibake.test(content)) failures.push(`${name}: likely UTF-8 mojibake`);
  }
  assert.deepEqual(failures, [], failures.join("\n"));
});

test("all nine client project cards have readable Persian metadata", () => {
  const projects = JSON.parse(readFileSync(join(root, "lib/portfolio-data.json"), "utf8"));
  const requiredSlugs = [
    "alshefa-eye-hospital", "belal-yousof-nazari", "ayub-ansar", "wesal-travel",
    "arg-company", "wassa", "zaitoon-zamarrod", "qaderi-motorcycle", "mirwais-yaqoobi",
  ];
  const fields = ["title", "category", "summary", "imageAlt", "previewLabel", "linkLabel"];
  for (const slug of requiredSlugs) {
    const project = projects.find((item) => item.caseStudySlug === slug);
    assert.ok(project, `Missing portfolio entry for ${slug}`);
    for (const field of fields) {
      assert.match(project[field] ?? "", /[\u0600-\u06ff]/, `${slug}.${field} has no Persian text`);
      assert.doesNotMatch(project[field] ?? "", /\?{3,}|\uFFFD/, `${slug}.${field} is corrupted`);
    }
  }
});
