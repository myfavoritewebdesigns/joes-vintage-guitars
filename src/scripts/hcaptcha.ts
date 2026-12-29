/**
 * One hCaptcha loader for every form that needs it: the contact forms, the photo
 * step on /thank-you/ and the serial report email.
 *
 * Call `load()` on the visitor's first interaction with a form, never on page
 * load, so the third-party script stays off the initial-load critical path.
 */

import { hcaptchaSiteKey } from "../config/site";

/** Minimal shape of the global hCaptcha API we rely on (explicit-render mode). */
interface HCaptcha {
  render(el: HTMLElement, opts: { sitekey: string; size: "normal" | "compact" }): string;
  getResponse(widgetId?: string): string;
  reset(widgetId?: string): void;
}
declare global {
  interface Window {
    hcaptcha?: HCaptcha;
    onJvgHcaptchaLoad?: () => void;
  }
}

const HCAPTCHA_SRC =
  "https://js.hcaptcha.com/1/api.js?render=explicit&onload=onJvgHcaptchaLoad";
const NORMAL_WIDTH = 303; // px, fixed by hCaptcha

let script: Promise<HCaptcha> | undefined;

/** Add the script tag once. A failed load is forgotten, so a later call can retry. */
function loadScript(): Promise<HCaptcha> {
  script ??= new Promise<HCaptcha>((resolve, reject) => {
    window.onJvgHcaptchaLoad = () => resolve(window.hcaptcha!);
    const s = document.createElement("script");
    s.src = HCAPTCHA_SRC;
    s.async = true;
    s.onerror = () => {
      s.remove();
      script = undefined;
      reject(new Error("hCaptcha script did not load"));
    };
    document.head.appendChild(s);
  });
  return script;
}

export interface Captcha {
  /** Show the widget. Safe to call often; false means it could not load. */
  load(): Promise<boolean>;
  /** True once the widget is on the page. */
  readonly ready: boolean;
  /** The visitor's answer, or "" when the box is not ticked. */
  token(): string;
  /** Clear a used answer: each one works only once. */
  reset(): void;
}

/** One widget in one empty element. */
export function createCaptcha(mount: HTMLElement): Captcha {
  let id: string | undefined;
  let loading: Promise<boolean> | undefined;
  return {
    load() {
      loading ??= loadScript()
        .then((hcaptcha) => {
          const narrow = mount.clientWidth > 0 && mount.clientWidth < NORMAL_WIDTH;
          id = hcaptcha.render(mount, { sitekey: hcaptchaSiteKey, size: narrow ? "compact" : "normal" });
          return true;
        })
        .catch((err) => {
          console.error("[hcaptcha]", err);
          loading = undefined;
          return false;
        });
      return loading;
    },
    get ready() {
      return id !== undefined;
    },
    token() {
      return id === undefined ? "" : (window.hcaptcha?.getResponse(id) ?? "");
    },
    reset() {
      if (id !== undefined) window.hcaptcha?.reset(id);
    },
  };
}

/** Load the widget the first time the visitor touches or focuses the form. */
export function loadOnFirstUse(form: HTMLElement, captcha: Captcha): void {
  const arm = () => void captcha.load();
  form.addEventListener("focusin", arm, { once: true });
  form.addEventListener("pointerdown", arm, { once: true });
}
