/**
 * Client handler for the "send us photos" form on /thank-you/ (part two of the
 * seller flow). Drag-and-drop or pick up to 10 images, resize them in the
 * browser so the email stays small, then POST multipart to /api/upload-photos.
 *
 * Name / email / phone are pre-filled from the sessionStorage handoff the main
 * form writes before its redirect (see src/scripts/contact-form.ts), but stay
 * editable. The same handoff carries the upload pass, so a visitor who just sent
 * the form never sees a second captcha. Without a pass (a later visit, another
 * tab, or one past its two hours) this form asks for its own.
 */

import { contact } from "../config/site";
import { createCaptcha, loadOnFirstUse } from "./hcaptcha";

const MAX_FILES = 10;
const MAX_DIM = 1600; // longest edge after resize
const JPEG_QUALITY = 0.8;
const ALLOWED = ["image/jpeg", "image/png", "image/gif", "image/webp"];
// iPhone HEIC/HEIF: admitted here and transcoded to JPEG in resize() when the browser
// can decode it (Safari/iOS ship the codecs; desktop Chrome/Firefox do not, so those
// fall through to a clear "couldn't convert" message instead of a silent drop or a
// doomed server round-trip). Some browsers also report an empty MIME type for HEIC, so
// we fall back to the file extension.
const HEIC_TYPES = ["image/heic", "image/heif", "image/heic-sequence", "image/heif-sequence"];
const IMG_EXT = /\.(jpe?g|png|gif|webp|heic|heif)$/i;
const isHeic = (f: File) => HEIC_TYPES.includes(f.type) || /\.(heic|heif)$/i.test(f.name);
const acceptable = (f: File) =>
  ALLOWED.includes(f.type) || isHeic(f) || (f.type === "" && IMG_EXT.test(f.name));

const TICK_THE_BOX = "Please tick the “I'm human” box and press Send again.";
const CHECK_NOT_LOADED = `The security check could not load. Please try again, or email your photos to ${contact.email}.`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

/** A server-acceptable original type can be sent untouched when we can't re-encode it. */
const sendableAsIs = (file: File): { blob: Blob; ext: string } | null =>
  ALLOWED.includes(file.type)
    ? { blob: file, ext: (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg") }
    : null;

/** Downscale + recompress to JPEG so phone photos fit under the email cap. GIFs pass
 *  through unchanged. HEIC/HEIF is transcoded to JPEG wherever the browser can decode it.
 *  Returns null when the file can't be decoded AND isn't a type the server accepts
 *  (e.g. an iPhone HEIC in a browser without HEIC codecs) so the caller can surface a
 *  clear message rather than let it round-trip to a server rejection. */
async function resize(file: File): Promise<{ blob: Blob; ext: string } | null> {
  if (file.type === "image/gif") return { blob: file, ext: "gif" };
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return sendableAsIs(file);
  }
  let { width, height } = bitmap;
  const longest = Math.max(width, height);
  if (longest > MAX_DIM) {
    const scale = MAX_DIM / longest;
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return sendableAsIs(file);
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", JPEG_QUALITY));
  return blob ? { blob, ext: "jpg" } : sendableAsIs(file);
}

const fmtSize = (b: number) => (b < 1024 * 1024 ? `${Math.round(b / 1024)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

function init() {
  const form = $<HTMLFormElement>("jvg-photo-form");
  if (!form) return;
  // These elements always render together with the form on /thank-you/. Cast to
  // non-null so the closures below don't trip TS "possibly null" on captured vars.
  const input = document.getElementById("pu-input") as HTMLInputElement;
  const dropzone = document.getElementById("pu-dropzone") as HTMLElement;
  const list = document.getElementById("pu-list") as HTMLUListElement;
  const submit = document.getElementById("pu-submit") as HTMLButtonElement;
  const status = document.getElementById("pu-status") as HTMLElement;

  // Pre-fill from the sessionStorage handoff the main form writes on redirect.
  // PII deliberately does NOT travel in the URL (it would leak into GA4,
  // Cloudflare logs, browser history, and outbound Referer headers).
  const handoff: Record<string, string> = (() => {
    try {
      return JSON.parse(sessionStorage.getItem("jvg:lead-handoff") ?? "{}") as Record<string, string>;
    } catch {
      return {}; // Malformed or unavailable storage: the form just starts empty.
    }
  })();

  for (const key of ["name", "email", "phone"] as const) {
    const el = $<HTMLInputElement>(`pu-${key}`);
    const val = handoff[key];
    if (el && val) el.value = val;
  }

  const captcha = createCaptcha(document.getElementById("pu-captcha") as HTMLElement);
  let uploadPass = handoff.uploadPass ?? "";
  if (!uploadPass) loadOnFirstUse(form, captcha);

  let files: File[] = [];

  const setStatus = (state: string, msg: string) => {
    status.dataset.state = state;
    status.textContent = msg;
  };

  function render() {
    list.innerHTML = "";
    files.forEach((f, i) => {
      const li = document.createElement("li");
      li.className = "pu-item";
      const span = document.createElement("span");
      span.className = "pu-item__name";
      span.textContent = `${f.name} · ${fmtSize(f.size)}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pu-item__remove";
      btn.setAttribute("aria-label", `Remove ${f.name}`);
      btn.textContent = "×";
      btn.addEventListener("click", () => {
        files.splice(i, 1);
        render();
      });
      li.append(span, btn);
      list.appendChild(li);
    });
    submit.disabled = files.length === 0;
    dropzone.dataset.count = String(files.length);
  }

  function add(fileList: FileList | File[]) {
    const incoming = Array.from(fileList).filter((f) => acceptable(f));
    if (incoming.length === 0 && (fileList as FileList).length > 0) {
      setStatus("error", "Those files aren't supported. Use JPG, PNG, GIF, WebP, or iPhone HEIC.");
      return;
    }
    for (const f of incoming) {
      if (files.length >= MAX_FILES) break;
      if (!files.some((x) => x.name === f.name && x.size === f.size)) files.push(f);
    }
    if (files.length >= MAX_FILES) setStatus("info", `That's the max of ${MAX_FILES} photos.`);
    else if (status.dataset.state === "error") setStatus("idle", "");
    render();
  }

  input.addEventListener("change", () => {
    if (input.files) add(input.files);
    input.value = "";
  });
  dropzone.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    input.click();
  });
  dropzone.addEventListener("keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === "Enter" || k === " ") {
      e.preventDefault();
      input.click();
    }
  });
  ["dragenter", "dragover"].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.dataset.drag = "1";
    })
  );
  ["dragleave", "drop"].forEach((ev) =>
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      delete dropzone.dataset.drag;
    })
  );
  dropzone.addEventListener("drop", (e) => {
    const dt = (e as DragEvent).dataTransfer;
    if (dt?.files) add(dt.files);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setStatus("error", "Please add at least one photo.");
      return;
    }
    const email = $<HTMLInputElement>("pu-email")?.value.trim() ?? "";
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus("error", "Please enter the email address you used so Joe knows whose photos these are.");
      $<HTMLInputElement>("pu-email")?.focus();
      return;
    }

    if (!uploadPass && !captcha.ready) {
      setStatus("error", "The security check is still loading. Please wait a moment, tick “I'm human” and press Send again.");
      if (!(await captcha.load())) setStatus("error", CHECK_NOT_LOADED);
      return;
    }
    if (!uploadPass && !captcha.token()) {
      setStatus("error", TICK_THE_BOX);
      return;
    }

    submit.disabled = true;
    setStatus("submitting", "Resizing and sending your photos…");

    const fd = new FormData();
    fd.set("name", $<HTMLInputElement>("pu-name")?.value.trim() ?? "");
    fd.set("email", email);
    fd.set("phone", $<HTMLInputElement>("pu-phone")?.value.trim() ?? "");
    fd.set("message", $<HTMLTextAreaElement>("pu-message")?.value.trim() ?? "");
    fd.set("_gotcha", $<HTMLInputElement>("pu-gotcha")?.value ?? "");

    try {
      const failed: string[] = [];
      for (const f of files) {
        const r = await resize(f);
        if (!r) {
          failed.push(f.name);
          continue;
        }
        const base = f.name.replace(/\.[^.]+$/, "") || "photo";
        fd.append("photos", r.blob, `${base}.${r.ext}`);
      }
      if (failed.length) {
        const which = failed.length === 1 ? "that photo" : "those photos";
        setStatus(
          "error",
          `We couldn't convert ${which} in this browser: ${failed.join(", ")}. iPhone HEIC photos convert best in Safari, or set Settings > Camera > Formats > Most Compatible and add again, or send a JPG.`
        );
        submit.disabled = false;
        return;
      }
      const headers: Record<string, string> = uploadPass
        ? { "X-Upload-Pass": uploadPass }
        : { "X-Captcha-Response": captcha.token() };
      const res = await fetch("/api/upload-photos", { method: "POST", headers, body: fd });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; error?: string };
      if (res.ok && body.ok) {
        files = [];
        render();
        form.querySelector(".pu-grid")?.remove();
        setStatus("success", "Got them! Your photos are on the way to Joe. Thanks.");
        submit.remove();
      } else {
        captcha.reset();
        submit.disabled = false;
        if (body.code === "captcha") {
          // The pass ran out or the answer was refused. The chosen photos stay in the list.
          uploadPass = "";
          setStatus("error", TICK_THE_BOX);
          if (!(await captcha.load())) setStatus("error", CHECK_NOT_LOADED);
        } else {
          setStatus("error", body.error || "Something went wrong sending your photos. Please try again.");
        }
      }
    } catch (err) {
      console.error("[photo-upload]", err);
      captcha.reset();
      setStatus("error", "Network error. Please try again, or email your photos to Joe directly.");
      submit.disabled = false;
    }
  });

  render();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
