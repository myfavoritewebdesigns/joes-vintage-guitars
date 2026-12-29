/**
 * Shared checks for the three form Functions (contact, upload-photos,
 * serial-report). This file exports no onRequest handler, so Pages does not
 * treat it as a route.
 */

/** Cap for the JSON forms. The photo upload has its own, larger limit. */
const MAX_JSON_BYTES = 50 * 1024;
const PASS_LIFETIME_SECONDS = 2 * 60 * 60;
const PASS_PREFIX = "jvg-upload-pass.v1";

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

/**
 * The page that posts must be on the same origin as the Function. Browsers
 * always send Origin with a POST, so a missing one is refused. This covers
 * production, previews and local runs without a setting.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

/** Read a JSON object, counting the real bytes and not only the declared length. */
export async function readJsonObject(
  request: Request,
): Promise<{ data: Record<string, unknown> } | { error: Response }> {
  const tooLarge = () => json({ ok: false, error: "That message is too long to send." }, 413);
  const invalid = () => json({ ok: false, error: "Invalid request body." }, 400);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_JSON_BYTES) return { error: tooLarge() };
  if (!request.body) return { error: invalid() };

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_JSON_BYTES) {
      await reader.cancel();
      return { error: tooLarge() };
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const data: unknown = JSON.parse(text + decoder.decode());
    if (!data || typeof data !== "object" || Array.isArray(data)) return { error: invalid() };
    return { data: data as Record<string, unknown> };
  } catch {
    return { error: invalid() };
  }
}

/** One line of text for a subject or an address: no line breaks or control characters. */
export const cleanLine = (value: unknown, max = 400): string =>
  String(value ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

/**
 * Free text for the email body: line breaks stay, other control characters go.
 * The cap equals the JSON limit, so a long message is never cut without notice.
 */
export const cleanText = (value: unknown, max = MAX_JSON_BYTES): string =>
  String(value ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]+/g, "").trim().slice(0, max);

/**
 * Check an hCaptcha answer. Returns null when it is good, else the response to
 * send. A missing secret refuses the request everywhere except on a local run,
 * so a lost setting can never switch the check off on the live site.
 */
export async function captchaProblem(
  request: Request,
  secret: string | undefined,
  token: string,
): Promise<Response | null> {
  const unavailable = () =>
    json({ ok: false, code: "unavailable", error: "The security check is unavailable right now." }, 503);
  if (!secret) {
    const host = new URL(request.url).hostname;
    if (host === "localhost" || host === "127.0.0.1") return null;
    console.error("[forms] HCAPTCHA_SECRET is not set; refusing submissions");
    return unavailable();
  }
  if (!token) return json({ ok: false, code: "captcha", error: "Captcha is required." }, 400);

  const body = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://api.hcaptcha.com/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (data.success === true) return null;
    console.warn("[forms] hcaptcha rejected:", (data["error-codes"] ?? []).join(", "));
    return json({ ok: false, code: "captcha", error: "Captcha verification failed." }, 400);
  } catch (err) {
    console.error("[forms] hcaptcha verify failed", err);
    return unavailable();
  }
}

/* ---------- Photo upload pass ---------- */
// The contact form hands this out after its captcha passes, so the optional
// photo step needs no second captcha. The prefix keeps the signature from ever
// matching the dashboard copy, which uses the same key.

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

const fromBase64Url = (value: string) =>
  Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

const passKey = (secret: string, use: "sign" | "verify") =>
  crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [use]);

export async function createUploadPass(secret: string, now = Date.now()): Promise<string> {
  const claim = `${Math.floor(now / 1000) + PASS_LIFETIME_SECONDS}.${crypto.randomUUID()}`;
  const signature = await crypto.subtle.sign(
    "HMAC",
    await passKey(secret, "sign"),
    new TextEncoder().encode(`${PASS_PREFIX}.${claim}`),
  );
  return `${claim}.${toBase64Url(new Uint8Array(signature))}`;
}

export async function validUploadPass(
  secret: string | undefined,
  pass: string,
  now = Date.now(),
): Promise<boolean> {
  const match = /^(\d{10})\.([0-9a-f-]{36})\.([\w-]{43})$/.exec(pass);
  if (!secret || !match) return false;
  const [, expires, nonce, signature] = match;
  if (Number(expires) * 1000 <= now) return false;
  return crypto.subtle.verify(
    "HMAC",
    await passKey(secret, "verify"),
    fromBase64Url(signature),
    new TextEncoder().encode(`${PASS_PREFIX}.${expires}.${nonce}`),
  );
}
