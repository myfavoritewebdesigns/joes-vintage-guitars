// Every eligible content photo in <main> gets a licensed ImageObject.
// The photo rule is shared with scripts/verify-image-license.mjs.
// Opt out with <LicensedImage licensed={false}>, data-license="none" on the
// image or an ancestor, or heroImageLicensed: false on a post. Owner story
// posts (category museum-original-owners) get a license on the hero only.
// The static site runs this at build time. It only adds one JSON-LD block to
// the head and leaves the body untouched.
import { defineMiddleware } from "astro:middleware";
import { load } from "cheerio";
import { isHeldOwnerStoryPhoto, isLicensableContentPhoto, licensedImageObjects, toPath } from "./lib/contentPhotoRule.mjs";
import { buildImageGraph } from "./lib/imageLicense";

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (!response.headers.get("content-type")?.includes("text/html")) return response;

  const html = await response.text();
  const $ = load(html);
  const licensedPaths = new Set<string>();
  let warnedAboutJsonLd = false;

  $('script[type="application/ld+json"]').each((_, script) => {
    let schema: unknown;
    try {
      schema = JSON.parse($(script).text());
    } catch {
      if (!warnedAboutJsonLd) {
        console.warn(`Malformed JSON-LD on ${context.url.pathname}`);
        warnedAboutJsonLd = true;
      }
      return;
    }

    for (const image of licensedImageObjects([schema])) {
      licensedPaths.add(toPath(image.contentUrl));
    }
  });

  const queued: { renderedSrc: string; alt?: string }[] = [];
  $("main img").each((_, el) => {
    if (!isLicensableContentPhoto($, el)) return;

    const img = $(el);
    const src = img.attr("src");
    if (!src) return;

    const path = toPath(src);
    if (licensedPaths.has(path)) return;
    // Owner story bodies mix Joe's photos with the family's; add nothing there
    // until Joe says which are his (see isHeldOwnerStoryPhoto).
    if (isHeldOwnerStoryPhoto(context.url.pathname, src)) return;
    licensedPaths.add(path);
    queued.push({ renderedSrc: src, alt: img.attr("alt") });
  });

  const headEnd = html.indexOf("</head>");
  if (queued.length === 0 || headEnd === -1) return new Response(html, response);

  const nodes = await buildImageGraph(queued);
  const tag = '<script type="application/ld+json">' +
    JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c") +
    "</script>";
  const newHtml = html.slice(0, headEnd) + tag + html.slice(headEnd);

  return new Response(newHtml, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
});
