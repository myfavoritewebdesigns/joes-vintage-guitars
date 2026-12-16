// The one rule for "is this <img> a content photo that must carry a license".
//
// Shared by src/middleware.ts, which adds a permissive ImageObject for every
// content photo inside <main> that does not already have one, and by
// scripts/verify-image-license.mjs, which fails the build check when any built
// page has a content photo without a node, a node without a photo, or a license
// on a photo marked as not Joe's. Keeping both on this file stops them drifting.
//
// What is NOT licensed (see CLAUDE.md, Image licensing):
//   - the brand mark (Joe's logo), which carries the restrictive brand terms in
//     Layout.astro's orgSchema instead;
//   - decorative images: empty alt, aria-hidden (self or ancestor), role=presentation;
//   - SVG icons, data URIs, images on another domain;
//   - the hero of any post marked `heroImageLicensed: false`, wherever it shows;
//   - anything marked data-license="none" on the <img> or an ancestor
//     (`<LicensedImage licensed={false}>` writes it): family, owner, third-party
//     or manufacturer photos Joe did not take.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Basename stems (the part before Astro's hash) of brand-mark image files. */
export const BRAND_MARK_STEMS = ["logo-joe-2"];

/**
 * Stems of hero photos on posts marked `heroImageLicensed: false` (owner and family
 * photos Joe did not take). Read from the post frontmatter, so the hero stays
 * unlicensed everywhere it shows: the post, archive and category cards, related posts.
 */
function readUnlicensedHeroStems() {
  const dir = join(process.cwd(), "src", "content", "blog");
  const stems = new Set();
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => /\.mdx?$/.test(f));
  } catch {
    return stems;
  }
  for (const f of files) {
    const text = readFileSync(join(dir, f), "utf8");
    const front = text.startsWith("---") ? text.slice(3, text.indexOf("\n---", 3)) : "";
    if (!/^heroImageLicensed:\s*false\s*$/m.test(front)) continue;
    const hero = front.match(/^heroImage:\s*["']?([^"'\r\n]+)["']?\s*$/m);
    if (hero) stems.add(fileStem(hero[1]));
  }
  return stems;
}
export const UNLICENSED_HERO_STEMS = readUnlicensedHeroStems();

const SITE_HOSTS = ["www.joesvintageguitarsaz.com", "joesvintageguitarsaz.com"];

function fileStem(src) {
  const base = src.split("?")[0].split("#")[0].split("/").pop() ?? "";
  // /_astro/<stem>.<hash>_<variant>.webp  or  /images/<stem>.jpg
  return base.split(".")[0];
}

function isOwnRaster(src) {
  if (!src || src.startsWith("data:")) return false;
  if (/^https?:\/\//i.test(src)) {
    try {
      if (!SITE_HOSTS.includes(new URL(src).hostname)) return false;
    } catch {
      return false;
    }
  } else if (!src.startsWith("/")) {
    return false;
  }
  return !/\.(svg|ico)(\?|#|$)/i.test(src);
}

/**
 * @param {import("cheerio").CheerioAPI} $
 * @param {import("domhandler").Element} el an <img> element
 */
export function isLicensableContentPhoto($, el) {
  const img = $(el);
  const src = img.attr("src") ?? "";
  if (!isOwnRaster(src)) return false;
  if ((img.attr("alt") ?? "").trim() === "") return false;
  if ((img.attr("role") ?? "") === "presentation") return false;
  if (img.closest('[aria-hidden="true"]').length) return false;
  if (img.closest('[data-license="none"]').length) return false;
  return !isOptedOutFile(src);
}

/** True for the brand mark and for photos a post marks as not Joe's to license. */
export function isOptedOutFile(src) {
  const stem = fileStem(src ?? "");
  return BRAND_MARK_STEMS.includes(stem) || UNLICENSED_HERO_STEMS.has(stem);
}

/** Root-relative form of a src or contentUrl, so the two compare exactly. */
export function toPath(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) {
    try {
      const u = new URL(url);
      return SITE_HOSTS.includes(u.hostname) ? u.pathname + u.search : url;
    } catch {
      return url;
    }
  }
  return url;
}

/**
 * Walk parsed JSON-LD values and return every ImageObject that carries both
 * `license` and `acquireLicensePage`, with `contentUrl` set to its image URL
 * (`contentUrl`, or `url` when that is all it has).
 * @param {unknown[]} values parsed JSON-LD blocks
 */
export function licensedImageObjects(values) {
  const out = [];
  const stack = [...values];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== "object") continue;
    if (Array.isArray(node)) {
      stack.push(...node);
      continue;
    }
    for (const v of Object.values(node)) if (v && typeof v === "object") stack.push(v);
    const type = node["@type"];
    const isImage = type === "ImageObject" || (Array.isArray(type) && type.includes("ImageObject"));
    // A node with only `url` still claims a license for that file, so check it too.
    const imageUrl = typeof node.contentUrl === "string" ? node.contentUrl : typeof node.url === "string" ? node.url : "";
    if (isImage && node.license && node.acquireLicensePage && imageUrl) {
      out.push({ ...node, contentUrl: imageUrl });
    }
  }
  return out;
}
