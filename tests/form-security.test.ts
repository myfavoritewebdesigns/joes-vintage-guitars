import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ALLOWED_FIELDS, onRequestPost as contact } from "../functions/api/contact.ts";
import { onRequestPost as upload } from "../functions/api/upload-photos.ts";
import { onRequestPost as report } from "../functions/api/serial-report.ts";
import { createUploadPass, validUploadPass } from "../functions/_form-security.ts";
import { possibleYears, tidySerial } from "../functions/_serial-years.ts";
import { answerStep, decodeSerial, PREFIXES } from "../src/data/fender-serials.ts";

// No test sends anything: fetch is replaced, and any unexpected address fails.
const SITE = "https://www.joesvintageguitarsaz.com";
const ENV = {
  MAILGUN_API_KEY: "test", MAILGUN_DOMAIN: "mg.example.test", MAILGUN_TO: "joe@example.test",
  HCAPTCHA_SECRET: "test-secret", FORM_SIGNING_KEY: "test-signing-key",
};
const quiet = { log: console.log, warn: console.warn, error: console.error };
console.warn = console.error = () => {};
test.after(() => Object.assign(console, quiet));

type Sent = { mail: FormData[]; dashboard: Record<string, string>[]; captcha: number };
function stubFetch({ captcha = "good", mailStatus = 200 } = {}): Sent {
  const sent: Sent = { mail: [], dashboard: [], captcha: 0 };
  globalThis.fetch = (async (url: string | URL, init: RequestInit = {}) => {
    const to = String(url);
    if (to.startsWith("https://api.hcaptcha.com/")) {
      sent.captcha++;
      if (captcha === "down") throw new Error("network");
      return Response.json({ success: captcha === "good" });
    }
    if (to.startsWith("https://api.mailgun.net/")) {
      sent.mail.push(init.body as FormData);
      return new Response("{}", { status: mailStatus });
    }
    if (to === "https://dashboard.joesvintageguitarsaz.com/t/form") {
      sent.dashboard.push(JSON.parse(String(init.body)));
      return new Response("{}");
    }
    throw new Error(`unexpected request to ${to}`);
  }) as typeof fetch;
  return sent;
}

const post = (path: string, body: BodyInit, origin: string | null = SITE, base = SITE) =>
  new Request(base + path, { method: "POST", body, headers: origin ? { Origin: origin } : {} });
const LEAD = { formId: "contact", name: "Test Person", email: "person@example.test", phone: "555", instrument: "Stratocaster" };
async function sendLead(lead: unknown, { env = ENV as object, origin = SITE as string | null, base = SITE } = {}) {
  const waits: Promise<unknown>[] = [];
  const res = await contact({
    request: post("/api/contact", typeof lead === "string" ? lead : JSON.stringify(lead), origin, base),
    env: env as typeof ENV, waitUntil: (p: Promise<unknown>) => { waits.push(p); },
  });
  await Promise.all(waits);
  return { status: res.status, body: await res.json() as { ok: boolean; code?: string; uploadPass?: string } };
}
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]);
type Proof = { pass?: string; answer?: string };
async function sendPhoto(proof: Proof, file = new File([JPEG], "a.jpg", { type: "image/jpeg" }), { origin = SITE, email = "person@example.test" } = {}) {
  const data = new FormData();
  data.set("email", email);
  data.append("photos", file);
  const request = post("/api/upload-photos", data, origin);
  if (proof.pass) request.headers.set("X-Upload-Pass", proof.pass);
  if (proof.answer) request.headers.set("X-Captcha-Response", proof.answer);
  const res = await upload({ request, env: ENV });
  return { status: res.status, body: await res.json() as { ok: boolean; code?: string; error?: string } };
}
async function sendReport(fields: Record<string, unknown>, origin: string | null = SITE) {
  const res = await report({
    request: post("/api/serial-report", JSON.stringify({ email: "person@example.test", consent: true, ...fields }), origin), env: ENV,
  });
  return { status: res.status, body: await res.json() as { ok: boolean; code?: string } };
}

test("a good lead reaches the email and the dashboard once, and returns a working upload pass", async () => {
  const sent = stubFetch();
  const r = await sendLead({ ...LEAD, "h-captcha-response": "answer" });
  assert.equal(r.status, 200);
  assert.equal(sent.mail.length, 1);
  assert.equal(sent.mail[0].get("subject"), "LEAD: Stratocaster - Test Person");
  assert.match(String(sent.mail[0].get("text")), /phone: 555/);
  assert.equal(sent.dashboard.length, 1);
  assert.equal(sent.dashboard[0].email, LEAD.email);
  assert.equal(await validUploadPass(ENV.FORM_SIGNING_KEY, r.body.uploadPass!), true);
});

test("a lead without a good captcha answer, address or origin sends nothing", async () => {
  const cases: [string, unknown, object, number][] = [
    ["no answer", LEAD, {}, 400],
    ["bad address", { ...LEAD, email: "person@nowhere", "h-captcha-response": "a" }, {}, 400],
    ["other site", { ...LEAD, "h-captcha-response": "a" }, { origin: "https://evil.example" }, 403],
    ["other pages.dev site", { ...LEAD, "h-captcha-response": "a" }, { origin: "https://evil.pages.dev" }, 403],
    ["no origin", { ...LEAD, "h-captcha-response": "a" }, { origin: null }, 403],
    ["null body", "null", {}, 400],
    ["list body", "[]", {}, 400],
    ["huge body", JSON.stringify({ ...LEAD, comments: "x".repeat(60_000) }), {}, 413],
    ["secret missing on the live site", { ...LEAD, "h-captcha-response": "a" }, { env: { ...ENV, HCAPTCHA_SECRET: undefined } }, 503],
  ];
  for (const [name, lead, options, status] of cases) {
    const sent = stubFetch();
    assert.equal((await sendLead(lead, options)).status, status, name);
    assert.equal(sent.mail.length + sent.dashboard.length, 0, name);
  }
  for (const [captcha, status, code] of [["bad", 400, "captcha"], ["down", 503, "unavailable"]] as const) {
    const sent = stubFetch({ captcha });
    const r = await sendLead({ ...LEAD, "h-captcha-response": "a" });
    assert.deepEqual([r.status, r.body.code, sent.mail.length, sent.dashboard.length], [status, code, 0, 0]);
  }
});

test("a local run without the secret still works", async () => {
  const sent = stubFetch();
  const local = "http://localhost:8788";
  assert.equal((await sendLead(LEAD, { env: { ...ENV, HCAPTCHA_SECRET: undefined }, origin: local, base: local })).status, 200);
  assert.equal(sent.mail.length, 1);
});

test("a long message arrives whole", async () => {
  const sent = stubFetch();
  const comments = "1964 Jaguar, all original\n".repeat(400) + "THE END";
  assert.equal((await sendLead({ ...LEAD, comments, "h-captcha-response": "a" })).status, 200);
  assert.match(String(sent.mail[0].get("text")), /THE END/);
});

test("a failed email is reported to the visitor and gives no pass", async () => {
  stubFetch({ mailStatus: 500 });
  const r = await sendLead({ ...LEAD, "h-captcha-response": "a" });
  assert.equal(r.status, 502);
  assert.equal(r.body.uploadPass, undefined);
});

test("unknown fields are dropped and line breaks never reach the subject", async () => {
  const sent = stubFetch();
  await sendLead({ ...LEAD, name: "A\r\nBcc: x@example.test", extra: "surprise", "h-captcha-response": "a" });
  assert.equal(sent.mail[0].get("subject"), "LEAD: Stratocaster - A Bcc: x@example.test");
  assert.doesNotMatch(String(sent.mail[0].get("text")), /surprise/);
  assert.equal("h-captcha-response" in sent.dashboard[0], false);
});

test("every field name used in a lead form is on the allowlist", () => {
  const files = ["src/components", "src/pages", "src/page-data"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.(astro|html)$/.test(f)).map((f) => join(dir, f)));
  const names = new Set<string>();
  let forms = 0;
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const [form] of text.matchAll(/<form\b[^>]*(?:data-jvg-contact-form|class="appraisal-form")[^>]*>[\s\S]*?<\/form>/g)) {
      forms++;
      for (const [, name] of form.matchAll(/<(?:input|select|textarea)\b[^>]*?\sname="([^"]+)"/g)) names.add(name);
    }
  }
  assert.ok(forms >= 5, `only ${forms} lead forms found`);
  // LeadForm's one computed name is either of these.
  for (const name of [...names, "instrument", "model"]) assert.ok(ALLOWED_FIELDS.has(name), `add "${name}" to ALLOWED_FIELDS`);
});

test("photos need a pass or a captcha answer", async () => {
  let sent = stubFetch();
  assert.equal((await sendPhoto({})).body.code, "captcha");
  assert.equal((await sendPhoto({ pass: "nonsense" })).status, 400);
  assert.equal((await sendPhoto({ pass: await createUploadPass("another-key") })).status, 400);
  assert.equal((await sendPhoto({ pass: await createUploadPass(ENV.FORM_SIGNING_KEY, Date.now() - 3 * 3600_000) })).status, 400);
  assert.equal(sent.mail.length, 0);

  sent = stubFetch();
  assert.equal((await sendPhoto({ pass: await createUploadPass(ENV.FORM_SIGNING_KEY) })).status, 200);
  assert.equal(sent.captcha, 0);
  assert.equal((await sendPhoto({ answer: "a" })).status, 200);
  assert.equal(sent.mail.length, 2);
});

test("photos need a real image, an address and our own page", async () => {
  const sent = stubFetch();
  const pass = await createUploadPass(ENV.FORM_SIGNING_KEY);
  const fake = await sendPhoto({ pass }, new File(["<html>"], "a.jpg", { type: "image/jpeg" }));
  assert.equal(fake.status, 400);
  assert.match(fake.body.error!, /a\.jpg/);
  assert.equal((await sendPhoto({ pass }, new File(["x"], "a.svg", { type: "image/svg+xml" }))).status, 400);
  assert.equal((await sendPhoto({ pass }, undefined, { email: "" })).body.code, "email");
  assert.equal((await sendPhoto({ pass }, undefined, { origin: "https://evil.pages.dev" })).status, 403);
  assert.equal(sent.mail.length, 0);
});

test("each allowed image type is recognized", async () => {
  const pass = await createUploadPass(ENV.FORM_SIGNING_KEY);
  const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  for (const [type, head] of [["image/png", "\x89PNG\r\n\x1a\n0000"], ["image/gif", "GIF89a000000"], ["image/webp", "RIFF0000WEBP"], ["image/jpeg", "\0\0\0\x18ftypheic"]]) {
    stubFetch();
    assert.equal((await sendPhoto({ pass }, new File([bytes(head)], "a", { type }))).status, 200, type);
  }
});

test("a dating report needs a captcha answer and a year the tool can show", async () => {
  let sent = stubFetch();
  assert.equal((await sendReport({ serial: "L12345", year: "Visit evil.example", "h-captcha-response": "a" })).status, 400);
  assert.equal((await sendReport({ serial: "F call 555 now", year: "1986–1987 (Made in Japan)", "h-captcha-response": "a" })).status, 400);
  const outcome = decodeSerial("L12345");
  assert.equal(outcome.kind, "result");
  const year = outcome.kind === "result" ? outcome.year : "";
  assert.equal((await sendReport({ serial: "L12345", year })).body.code, "captcha");
  assert.equal((await sendReport({ serial: "L12345", year, "h-captcha-response": "a" }, null)).status, 403);
  // The tool reads CA then a digit, so this shape must not carry a phone number out.
  assert.equal(possibleYears("CA 800-555-1234").size, 0);
  for (const [typed, clean] of [["E412345.", "E412345"], ["E4\u00a0 12345", "E4 12345"]]) assert.equal(tidySerial(typed), clean);
  assert.equal(sent.mail.length, 0);
  sent = stubFetch();
  assert.equal((await sendReport({ serial: "L12345", year, "h-captcha-response": "a" })).status, 200);
  assert.deepEqual(sent.mail.map((m) => m.get("to")), ["person@example.test", ENV.MAILGUN_TO]);
});

test("every year the tool shows can be emailed", () => {
  const serials = ["0100", "1300", "8001", "57000", "150000", "200000", "500001", "7612345", "76123", "MX15012345", "JD12000001",
    "R12345", "V012345", "S912345", "N912345", "T012345", "A012345", "B012345", "O012345", "L12345", "L123456",
    "E4 12345", "MZ 1 123456", "US10 012345", "MX 10 123456", "Z6 123456", "N9 12345", "S8 12345", "L-12345", "MN9N12345", "S9-12345",
    ...PREFIXES.map(([prefix]) => `${prefix}12345`)];
  for (const serial of serials) {
    const first = decodeSerial(serial);
    const years = possibleYears(serial);
    if (first.kind === "result") assert.ok(years.has(first.year), serial);
    if (first.kind === "ask") assert.ok(years.size > 0, serial);
  }
  const twoSteps = answerStep("S912345", "sjapan", "mij");
  assert.ok(twoSteps.kind === "result" && possibleYears("S912345").has(twoSteps.year));
});
