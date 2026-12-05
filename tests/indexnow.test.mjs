import assert from "node:assert/strict";
import test from "node:test";
import { capture, changedUrls, fingerprint, submit, ORIGIN, KEY } from "../scripts/indexnow.mjs";

const html = (text, chunk = "build-a") => `<html><head><title>Project</title><link rel="canonical" href="${ORIGIN}/portfolio/client"><meta name="description" content="Real project"></head><body><main><h1>Client</h1><p>${text}</p></main><script src="/_next/${chunk}.js"></script></body></html>`;
const snapshot = (text) => ({ version: 1, origin: ORIGIN, pages: { [`${ORIGIN}/portfolio/client`]: fingerprint(html(text)) } });
const before = snapshot("Old");
const candidate = snapshot("New");

test("editorial fingerprint ignores build churn but detects content, links and metadata", () => {
  assert.equal(fingerprint(html("same", "one")), fingerprint(html("same", "two")));
  for (const edited of [html("changed"), html("same").replace("Real project", "New description"), html("same").replace("</main>", '<a href="/database-solutions">Details</a></main>')]) {
    assert.notEqual(fingerprint(html("same")), fingerprint(edited));
  }
});

test("only new or changed canonical pages qualify", () => {
  assert.deepEqual(changedUrls(before, before), []);
  assert.deepEqual(changedUrls(before, candidate), [`${ORIGIN}/portfolio/client`]);
  assert.throws(() => changedUrls({ ...before, pages: {} }, candidate));
  assert.throws(() => changedUrls(before, { ...candidate, pages: { "https://other.example/": "a".repeat(64) } }));
});

test("failed or stale publication cannot submit anything", async () => {
  let calls = 0;
  await assert.rejects(submit({ before, candidate, published: before, request: async () => { calls++; } }), /differs/);
  assert.equal(calls, 0);
});

test("successful submission verifies key, sends changed URLs and deduplicates retry", async () => {
  const calls = [];
  const request = async (url, options) => {
    calls.push({ url, options });
    return new Response(url.endsWith(".txt") ? KEY : "", { status: 200 });
  };
  const result = await submit({ before, candidate, published: candidate, request });
  assert.equal(calls.length, 2);
  assert.deepEqual(JSON.parse(calls[1].options.body).urlList, [`${ORIGIN}/portfolio/client`]);
  assert.equal(JSON.parse(calls[1].options.body).keyLocation, `${ORIGIN}/${KEY}.txt`);
  const repeated = await submit({ before, candidate, published: candidate, state: result.state, request });
  assert.deepEqual(repeated.submitted, []);
  assert.equal(calls.length, 2);
});

test("key mismatch and rate limiting remain retryable without acknowledging URLs", async () => {
  await assert.rejects(submit({ before, candidate, published: candidate, request: async () => new Response("wrong") }), /key does not match/);
  const state = { pages: {} };
  await assert.rejects(submit({ before, candidate, published: candidate, state, request: async (url) => new Response(url.endsWith(".txt") ? KEY : "", { status: url.endsWith(".txt") ? 200 : 429 }) }), /429/);
  assert.deepEqual(state.pages, {});
});

test("capture reads initial HTML and rejects noindex URLs", async () => {
  const request = async (url) => new Response(url.endsWith("sitemap.xml") ? `<loc>${ORIGIN}/portfolio/client</loc>` : html("New"));
  assert.deepEqual(await capture("http://127.0.0.1:4371", request), candidate);
  await assert.rejects(capture("http://127.0.0.1:4371", async (url) => new Response(url.endsWith("sitemap.xml") ? `<loc>${ORIGIN}/api/private</loc>` : "")), /Not a public/);
  await assert.rejects(capture("http://127.0.0.1:4371", async (url) => new Response(url.endsWith("sitemap.xml") ? `<loc>${ORIGIN}/portfolio/client</loc>` : html("New").replace("</head>", '<meta name="robots" content="noindex"></head>'))), /Noindex/);
});
