/**
 * Cloudflare Pages Function — POST /api/contact
 *
 * Receives the JSON payload from any site form tagged `data-jvg-contact-form`
 * (handled client-side in src/scripts/contact-form.ts) and relays it to Joe's
 * inbox via the Mailgun HTTP API.
 *
 * Required env vars (CF Pages → Settings → Environment variables, as secrets):
 *   MAILGUN_API_KEY   Mailgun private API key
 *   MAILGUN_DOMAIN    e.g. "mg.joesvintageguitarsaz.com"
 *   MAILGUN_TO        recipient address (where leads land)
 * Optional:
 *   MAILGUN_FROM      sender; defaults to "Joe's Vintage Guitars <noreply@<DOMAIN>>"
 *   MAILGUN_REGION    "us" (default) or "eu" — picks the API host
 */

import {
  captchaProblem, cleanLine, cleanText, createUploadPass, EMAIL_RE, json, readJsonObject, sameOrigin,
} from "../_form-security.ts";

/**
 * Every field the site's forms send. Anything else is dropped, so a field added
 * to a form must be added here too; tests/form-security.test.ts fails if one is
 * missing. `dashboard_session_id` is added to the forms by the dashboard script.
 */
export const ALLOWED_FIELDS = new Set([
  "formId", "submittedAt", "dashboard_session_id",
  "name", "first-name", "last-name", "phone", "email", "comments", "reply",
  "your-name", "your-phone", "your-email", "your-message", "best-reply",
  "instrument", "model", "year", "serial-number", "appraisal-type", "instrument-count", "location",
]);

interface Env {
  MAILGUN_API_KEY: string;
  MAILGUN_DOMAIN: string;
  MAILGUN_TO: string;
  MAILGUN_FROM?: string;
  MAILGUN_REGION?: string;
  /** hCaptcha secret key. Submissions are refused without it, except on a local run. */
  HCAPTCHA_SECRET?: string;
  /** Shared HMAC secret for the dashboard copy. Server-side only, never in browser JS. */
  FORM_SIGNING_KEY: string;
}

/** Subset of Cloudflare's Pages-Function context we use (typed locally so we
 *  don't pull @cloudflare/workers-types globals into the browser-side build). */
interface PagesContext {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

/** Ensures the missing-signing-key warning is logged only once per isolate. */
let warnedMissingSigningKey = false;

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const { request, env } = context;
  // Fail loudly in logs if the project isn't configured, but don't leak details.
  if (!env.MAILGUN_API_KEY || !env.MAILGUN_DOMAIN || !env.MAILGUN_TO) {
    console.error("[api/contact] Missing Mailgun env vars");
    return json({ ok: false, error: "Email is not configured." }, 500);
  }

  if (!sameOrigin(request)) return json({ ok: false, error: "Request blocked." }, 403);

  const body = await readJsonObject(request);
  if ("error" in body) return body.error;

  // Honeypot: bots fill hidden fields. If present and non-empty, pretend success.
  if (typeof body.data._gotcha === "string" && body.data._gotcha.trim() !== "") {
    return json({ ok: true });
  }

  const payload: Record<string, string> = {};
  for (const [key, value] of Object.entries(body.data)) {
    if (ALLOWED_FIELDS.has(key) && typeof value === "string") payload[key] = cleanText(value);
  }

  // Check the address before the captcha is spent and before anything is sent.
  const email = cleanLine(payload.email ?? payload["your-email"]);
  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, code: "email", error: "A valid email is required." }, 400);
  }

  const problem = await captchaProblem(request, env.HCAPTCHA_SECRET, String(body.data["h-captcha-response"] ?? ""));
  if (problem) return problem;

  if (env.FORM_SIGNING_KEY) {
    // Send to the dashboard first, in the background, independent of the Mailgun email below.
    const timestamp = String(Math.floor(Date.now() / 1000));
    const nonce = crypto.randomUUID();
    const forwarded = JSON.stringify(payload);
    const copy = (async () => {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.FORM_SIGNING_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const bytes = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${nonce}.${forwarded}`)));
      const signature = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      const res = await fetch('https://dashboard.joesvintageguitarsaz.com/t/form', {
        method: 'POST', body: forwarded, redirect: 'manual', signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json', 'X-Form-Timestamp': timestamp, 'X-Form-Nonce': nonce, 'X-Form-Signature': signature },
      });
      // Cloudflare's runtime has no redirect: 'error', so treat any non-2xx (a redirect included) as a failure.
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    })().catch((err) => { console.warn(`[api/contact] Dashboard copy failed: ${err instanceof Error ? err.message : String(err)}`); });
    try { context.waitUntil(copy); } catch { /* the copy still runs; never fail the form over it */ }
  } else if (!warnedMissingSigningKey) {
    warnedMissingSigningKey = true;
    console.warn("[api/contact] FORM_SIGNING_KEY not set, skipping dashboard copy");
  }

  const formId = cleanLine(payload.formId ?? "unknown", 60);
  const name = cleanLine(payload.name ?? payload["your-name"]);
  // Make/Model box leads the subject line. It posts as "instrument" on the
  // combined-field forms and "model" on the brand pages (make implied). Fall
  // back to the name, then a generic label, if the seller left it blank.
  const makeModel = cleanLine(payload.instrument ?? payload.model);

  // Build a readable plaintext body from every submitted field.
  // dashboard_session_id is for the dashboard copy only, so keep it out of the email.
  const skip = new Set(["formId", "submittedAt", "dashboard_session_id"]);
  const lines = Object.entries(payload)
    .filter(([k, v]) => !skip.has(k) && v !== "")
    .map(([k, v]) => `${k}: ${v}`);

  const text = [
    `New ${formId} submission from joesvintageguitarsaz.com`,
    "",
    ...lines,
    "",
    `Submitted: ${payload.submittedAt ?? new Date().toISOString()}`,
  ].join("\n");

  const region = (env.MAILGUN_REGION ?? "us").toLowerCase();
  const host = region === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
  const endpoint = `https://${host}/v3/${env.MAILGUN_DOMAIN}/messages`;

  const from = env.MAILGUN_FROM ?? `Joe's Vintage Guitars <noreply@${env.MAILGUN_DOMAIN}>`;

  const form = new FormData();
  form.set("from", from);
  form.set("to", env.MAILGUN_TO);
  // The seller's name goes on the end so two leads for the same model (two
  // "Stratocaster" leads an hour apart) get different subjects. Gmail stacks
  // same-subject emails from the same sender into one conversation.
  const subjectLabel = [makeModel, name].filter(Boolean).join(" - ") || "New website lead";
  form.set("subject", `LEAD: ${subjectLabel}`);
  form.set("text", text);
  form.set("h:Reply-To", email);

  const auth = "Basic " + btoa(`api:${env.MAILGUN_API_KEY}`);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: auth },
      body: form,
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) {
      const detail = await res.text();
      console.error(`[api/contact] Mailgun ${res.status}: ${detail}`);
      return json({ ok: false, error: "Could not send your message." }, 502);
    }
    // The pass lets the optional photo step on /thank-you/ skip a second captcha.
    // The lead is already sent, so a missing pass must not turn this into an error.
    const uploadPass = env.FORM_SIGNING_KEY
      ? await createUploadPass(env.FORM_SIGNING_KEY).catch(() => undefined)
      : undefined;
    return json({ ok: true, uploadPass });
  } catch (err) {
    console.error("[api/contact]", err);
    return json({ ok: false, error: "Could not send your message." }, 502);
  }
};
