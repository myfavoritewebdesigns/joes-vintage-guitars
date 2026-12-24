/**
 * Shared client-side submit handler for all contact forms on the site.
 *
 * Any <form> with `data-jvg-contact-form` will be intercepted on submit. The
 * payload is POSTed to /api/contact, a Cloudflare Pages Function backed by
 * Mailgun. Local Astro development may not run that function, so only a
 * localhost 404 is treated as the development stub.
 *
 * Each form should set `data-form-id="<source-name>"` so the handler knows
 * which form fired (e.g., "consultation", "contact", "free-appraisal").
 */

import { contact } from "../config/site";
import { createCaptcha, loadOnFirstUse, type Captcha } from "./hcaptcha";

type FormState = "idle" | "submitting" | "success" | "error";

/**
 * sessionStorage key carrying the seller's basics to /thank-you/ so part two
 * can pre-fill them. This used to be a URL query string, which leaked the
 * lead's name/email/phone into GA4, Cloudflare logs, browser history, and any
 * outbound Referer header. Never put PII back in the URL.
 */
const HANDOFF_KEY = "jvg:lead-handoff";

/**
 * Report the lead to WhatConverts via the inline `jvgWcTrack` global that
 * Layout.astro defines (NOT an import — see the comment there for why, and for
 * why a manual push is required at all). Because WhatConverts' own script
 * captured this visitor's session, pushing from the browser keeps the lead's
 * source / medium / campaign attribution intact.
 */
function wcCapture(payload: Record<string, unknown>, label: string): void {
  window.jvgWcTrack?.(payload, label);
}

declare global {
  interface Window {
    /** WhatConverts capture helper, defined inline in Layout.astro. */
    jvgWcTrack?: (payload: Record<string, unknown>, formLabel: string) => void;
  }
}

/** The form's reserved captcha spot, or a new one above the submit button. */
function captchaMount(form: HTMLFormElement): HTMLElement {
  const existing = form.querySelector<HTMLElement>(".h-captcha-mount");
  if (existing) return existing;
  const mount = document.createElement("div");
  mount.className = "h-captcha-mount";
  const submit = form.querySelector('button[type="submit"]');
  if (submit) submit.before(mount);
  else form.appendChild(mount);
  return mount;
}

function setState(form: HTMLFormElement, state: FormState, message?: string) {
  form.dataset.state = state;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (submit) submit.disabled = state === "submitting";

  let banner = form.querySelector<HTMLDivElement>(".jvg-form-banner");
  if (!banner && state !== "idle") {
    banner = document.createElement("div");
    banner.className = "jvg-form-banner";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    form.prepend(banner);
  }
  if (banner) {
    banner.textContent = message ?? "";
    banner.dataset.state = state;
    if (state === "error") banner.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

async function handleSubmit(e: SubmitEvent, captcha: Captcha) {
  const form = e.currentTarget as HTMLFormElement;
  e.preventDefault();

  // Basic native validation pass
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  // Require a solved hCaptcha before we bother the server.
  if (!captcha.ready) {
    setState(form, "error", "The security check is still loading. Please wait a moment, tick “I'm human” and press Send again.");
    if (!(await captcha.load())) {
      setState(form, "error", `The security check could not load. Please try again, or call ${contact.phone}.`);
    }
    return;
  }
  if (!captcha.token()) {
    setState(form, "error", "Please complete the “I'm human” check above.");
    return;
  }

  const data = new FormData(form);
  const payload: Record<string, unknown> = {
    formId: form.dataset.formId ?? "unknown",
    submittedAt: new Date().toISOString(),
  };
  for (const [k, v] of data.entries()) payload[k] = v;

  setState(form, "submitting", "Sending…");

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    // On success (or the localhost-only 404 dev stub), restore the original two-step flow:
    // send the seller to /thank-you/, where they can optionally upload photos.
    // The basics ride in sessionStorage (same-tab, same-origin, never sent over
    // the wire) so part two can pre-fill them without exposing PII in the URL.
    // A deployed 404 must remain an error so a missing Function can never show
    // visitors a false success. The exception only supports `astro dev` on the
    // local machine; jvgWcTrack no-ops off the production hostname.
    const isLocalDevStub = import.meta.env.DEV
      && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
      && res.status === 404;
    // Some upstream errors don't return JSON.
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string; uploadPass?: string };
    if ((res.ok && body.ok === true) || isLocalDevStub) {
      wcCapture(payload, String(payload.formId ?? "contact"));
      const pick = (...keys: string[]) => {
        for (const k of keys) {
          const v = payload[k];
          if (v != null && String(v).trim() !== "") return String(v).trim();
        }
        return "";
      };
      const handoff = {
        name: pick("name", "your-name"),
        email: pick("email", "your-email"),
        phone: pick("phone", "your-phone"),
        // Lets the photo step skip a second captcha for two hours.
        uploadPass: body.uploadPass ?? "",
      };
      try {
        sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff));
      } catch {
        // Private-browsing or storage-disabled: part two just starts empty.
      }
      window.location.assign("/thank-you/");
      return;
    }
    if (body.code === "email") {
      // The address is checked first, so the captcha answer is still good.
      setState(form, "error", "Please check your email address and press Send again.");
      return;
    }
    captcha.reset();
    if (body.code === "captcha") {
      setState(form, "error", "Please tick the “I'm human” box and press Send again.");
    } else if (body.code === "unavailable") {
      setState(form, "error", `The security check is not working right now. Please call ${contact.phone}.`);
    } else {
      setState(form, "error", `Something went wrong. Please call ${contact.phone}.`);
    }
  } catch (err) {
    console.error("[contact-form]", err);
    setState(form, "error", `Network error. Please call ${contact.phone}.`);
    captcha.reset();
  }
}

function init() {
  const forms = document.querySelectorAll<HTMLFormElement>("form[data-jvg-contact-form]");
  if (forms.length === 0) return;

  forms.forEach((form) => {
    if (form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    const captcha = createCaptcha(captchaMount(form));
    form.addEventListener("submit", (e) => handleSubmit(e, captcha));
    // Filling any field fires focusin first, so the check loads well before they can submit.
    loadOnFirstUse(form, captcha);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
