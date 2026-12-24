/**
 * Cloudflare Pages Function — POST /api/upload-photos
 *
 * Receives a multipart/form-data upload from the "send us photos" form on
 * /thank-you/ (part two of the original two-step seller flow) and emails the
 * images to Joe as Mailgun attachments. Photos are resized client-side before
 * upload (see src/scripts/photo-upload.ts), so the message stays under
 * Mailgun's ~25MB cap.
 *
 * Uses the same Mailgun env vars as functions/api/contact.ts:
 *   MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_TO  (required)
 *   MAILGUN_FROM, MAILGUN_REGION                 (optional)
 *
 * Spam protection: honeypot field, same-origin check, and proof of an hCaptcha
 * answer. The contact form hands out a two-hour upload pass once its own captcha
 * passes, so the photo step still needs no second one. A visitor without a pass
 * (a later visit, another tab) answers the captcha here instead.
 */

import {
  captchaProblem, cleanLine, cleanText, EMAIL_RE, json, sameOrigin, validUploadPass,
} from "../_form-security.ts";

interface Env {
  MAILGUN_API_KEY: string;
  MAILGUN_DOMAIN: string;
  MAILGUN_TO: string;
  MAILGUN_FROM?: string;
  MAILGUN_REGION?: string;
  HCAPTCHA_SECRET?: string;
  /** Signs the upload pass that functions/api/contact.ts hands out. */
  FORM_SIGNING_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

const MAX_FILES = 10;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB per file (generous; client resizes first)
const MAX_TOTAL_BYTES = 22 * 1024 * 1024; // keep the whole message under Mailgun's 25MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

const MAX_REQUEST_BYTES = MAX_TOTAL_BYTES + 1024 * 1024; // photos plus the text fields

/** True when the first bytes are a known photo format, whatever the file is named. */
async function isPhoto(file: File): Promise<boolean> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = String.fromCharCode(...b);
  return (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) // JPEG
    || ascii.startsWith("\x89PNG\r\n\x1a\n")
    || ascii.startsWith("GIF87a") || ascii.startsWith("GIF89a")
    || (ascii.startsWith("RIFF") && ascii.slice(8) === "WEBP")
    || /^ftyp(hei|hev|mif|msf)/.test(ascii.slice(4)); // iPhone HEIC saved as .jpg
}

export const onRequestPost = async ({ request, env }: PagesContext): Promise<Response> => {
  if (!env.MAILGUN_API_KEY || !env.MAILGUN_DOMAIN || !env.MAILGUN_TO) {
    console.error("[upload-photos] Missing Mailgun env vars");
    return json({ ok: false, error: "Photo uploads are not configured yet." }, 500);
  }

  if (!sameOrigin(request)) {
    return json({ ok: false, error: "Request blocked." }, 403);
  }

  if (Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST_BYTES) {
    return json({ ok: false, error: "Those photos are too large in total. Please send a few at a time." }, 413);
  }

  // The pass or captcha answer travels in a header so it is checked before the
  // photos are read: a slow upload can outlast an answer, which lives about two minutes.
  if (!(await validUploadPass(env.FORM_SIGNING_KEY, request.headers.get("X-Upload-Pass") ?? ""))) {
    const problem = await captchaProblem(request, env.HCAPTCHA_SECRET, request.headers.get("X-Captcha-Response") ?? "");
    if (problem) return problem;
  }

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return json({ ok: false, error: "Invalid upload." }, 400);
  }

  // Honeypot: bots fill hidden fields. Pretend success.
  if (String(data.get("_gotcha") ?? "").trim() !== "") return json({ ok: true });

  const name = cleanLine(data.get("name"));
  const email = cleanLine(data.get("email"));
  const phone = cleanLine(data.get("phone"));
  const message = cleanText(data.get("message"));
  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, code: "email", error: "Please enter a valid email address." }, 400);
  }

  const files = data.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return json({ ok: false, error: "Please add at least one photo." }, 400);
  if (files.length > MAX_FILES) return json({ ok: false, error: `Please send up to ${MAX_FILES} photos.` }, 400);

  let total = 0;
  for (const f of files) {
    if (!ALLOWED_TYPES.has(f.type)) {
      return json({ ok: false, error: "Only JPG, PNG, GIF, or WebP images are allowed." }, 400);
    }
    if (f.size > MAX_FILE_BYTES) {
      return json({ ok: false, error: "One of the images is too large to send by email." }, 400);
    }
    if (!(await isPhoto(f))) {
      return json({ ok: false, error: `We can't read ${cleanLine(f.name, 80)} as a photo. Please remove it or send a JPG.` }, 400);
    }
    total += f.size;
  }
  if (total > MAX_TOTAL_BYTES) {
    return json({ ok: false, error: "Those photos are too large in total. Please send a few at a time." }, 400);
  }

  const text = [
    "New photo upload from joesvintageguitarsaz.com",
    "",
    name && `Name: ${name}`,
    `Email: ${email}`,
    phone && `Phone: ${phone}`,
    message && `Message: ${message}`,
    `Photos attached: ${files.length}`,
  ]
    .filter(Boolean)
    .join("\n");

  const region = (env.MAILGUN_REGION ?? "us").toLowerCase();
  const host = region === "eu" ? "api.eu.mailgun.net" : "api.mailgun.net";
  const endpoint = `https://${host}/v3/${env.MAILGUN_DOMAIN}/messages`;
  const from = env.MAILGUN_FROM ?? `Joe's Vintage Guitars <noreply@${env.MAILGUN_DOMAIN}>`;

  const out = new FormData();
  out.set("from", from);
  out.set("to", env.MAILGUN_TO);
  out.set("subject", `Website photos${name ? ` from ${name}` : ""}`);
  out.set("text", text);
  out.set("h:Reply-To", email);

  let i = 1;
  for (const f of files) {
    const ext = (f.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
    out.append("attachment", f, `photo-${i++}.${ext}`);
  }

  const auth = "Basic " + btoa(`api:${env.MAILGUN_API_KEY}`);
  try {
    const res = await fetch(endpoint, { method: "POST", headers: { Authorization: auth }, body: out, signal: AbortSignal.timeout(60000) });
    if (!res.ok) {
      console.error(`[upload-photos] Mailgun ${res.status}: ${await res.text()}`);
      return json({ ok: false, error: "Could not send your photos. Please email them to Joe directly." }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("[upload-photos]", err);
    return json({ ok: false, error: "Could not send your photos. Please try again." }, 502);
  }
};
