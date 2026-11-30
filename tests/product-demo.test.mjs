import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

async function loadModule(path) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}
const { validateLead } = await loadModule("lib/lead.ts");
const { buildWhatsappLeadLink } = await loadModule("lib/whatsapp-link.ts");
const { formatLeadMessage, sendWhatsAppLead } = await loadModule("lib/whatsapp.ts");
const lead = { name: "آزمایش رابط", phone: "0700000000", source: "product-logistics-management-system" };

test("demo province is required when the form supplies the province field; other forms still work", () => {
  assert.equal(validateLead(lead).ok, true);
  for (const province of ["", "  ", "x".repeat(81)]) {
    const result = validateLead({ ...lead, province });
    assert.equal(result.ok, false);
    assert.equal(result.field, "province");
  }
  const result = validateLead({ ...lead, province: " کابل " });
  assert.equal(result.ok, true);
  assert.equal(result.data.province, "کابل");
});

test("province survives browser WhatsApp and server text delivery", () => {
  const chosen = { ...lead, province: "هرات" };
  assert.match(new URL(buildWhatsappLeadLink("93700000000", chosen)).searchParams.get("text"), /ولایت: هرات/);
  assert.match(formatLeadMessage(chosen, new Date("2026-10-22T00:00:00Z")), /ولایت: هرات/);
});

test("province survives the existing WhatsApp template variables without a real send", async () => {
  const keys = ["WHATSAPP_TEMPLATE_NAME", "WHATSAPP_TO", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_ACCESS_TOKEN"];
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
  const originalFetch = globalThis.fetch;
  let body;
  try {
    for (const key of keys) process.env[key] = "local-test";
    globalThis.fetch = async (_url, options) => { body = JSON.parse(options.body); return new Response("{}", { status: 200 }); };
    await sendWhatsAppLead({ ...lead, province: "کابل" }, new Date("2026-10-22T00:00:00Z"));
    assert.match(JSON.stringify(body.template.components), /ولایت: کابل/);
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key]; }
  }
});
