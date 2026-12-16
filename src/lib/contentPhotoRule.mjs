// The one rule for "is this <img> a content photo that must carry a license".
//
// Shared by the layout (src/layouts/Layout.astro), which emits a permissive
// ImageObject for every content photo inside <main> that does not already have
// one, and by scripts/verify-image-license.mjs, which fails the build check when
// any built page has a content photo without a node or a node without a photo.
// Keeping both on this file is what stops the two from drifting apart.
//
// Joe shot every content photo on the site (see CLAUDE.md, Image licensing).
// What is NOT licensed, per that section:
//   - the brand mark (Joe's logo), which carries the restrictive brand terms in
//     Layout.astro's orgSchema instead;
//   - decorative images: empty alt, aria-hidden (self or ancestor), role=presentation;
//   - SVG icons, data URIs, images on another domain;
//   - anything a page marks with data-license="none" on the <img> or an ancestor
//     (use this for a third-party or manufacturer photo Joe did not shoot).

/** Basename stems (the part before Astro's hash) of brand-mark image files. */
export const BRAND_MARK_STEMS = ["logo-joe-2"];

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
  if (BRAND_MARK_STEMS.includes(fileStem(src))) return false;
  return true;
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
