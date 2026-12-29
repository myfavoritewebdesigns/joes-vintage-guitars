/**
 * Old WordPress image addresses: send a missing size variant to its original.
 *
 * The original upload files are served as plain static files from
 * public/wp-content/uploads/ (status 200). WordPress also made a resized copy
 * of every upload (`photo-1024x683.jpg`) and an optimizer made a WebP copy of
 * each (`photo-1024x683.jpg.webp`). About 3,500 of those addresses were in the
 * old site's pages, more than the 2,000 static rules `_redirects` allows, and a
 * `_redirects` placeholder must match a whole path segment, so it cannot strip
 * the size from a file name. This Function covers them with one rule.
 *
 * It runs only for /wp-content/uploads/* (see public/_routes.json). A file that
 * exists is served unchanged. On a 404 it tries, in order: the address without
 * the `.webp` on the end, then without the size, preferring WordPress's
 * `-scaled` full-size copy, then the unscaled file. The first one that exists
 * gets a 301. Nothing matched keeps the normal 404.
 *
 * See the 2026-11-30 decision log row in CLAUDE.md.
 */
interface AssetFetcher {
  fetch(input: Request | string | URL): Promise<Response>;
}

interface PagesContext {
  request: Request;
  env: { ASSETS: AssetFetcher };
  next(): Promise<Response>;
}

const IMAGE_EXT = /\.(?:jpe?g|png|gif|webp)$/i;
const DOUBLE_WEBP = /(\.(?:jpe?g|png|gif))\.webp$/i;
const SIZE_SUFFIX = /-\d+x\d+(?=\.[a-z]+$)/i;
const SCALED_SUFFIX = /-scaled(?=\.[a-z]+$)/i;

export function legacyTargets(pathname: string): string[] {
  if (!IMAGE_EXT.test(pathname)) return [];
  const noWebp = pathname.replace(DOUBLE_WEBP, "$1");
  const noSize = noWebp.replace(SIZE_SUFFIX, "");
  const unscaled = noSize.replace(SCALED_SUFFIX, "");
  const scaled = unscaled.replace(/(\.[a-z]+)$/i, "-scaled$1");
  const seen = new Set<string>([pathname]);
  const out: string[] = [];
  for (const candidate of [noWebp, scaled, unscaled]) {
    if (!seen.has(candidate)) {
      seen.add(candidate);
      out.push(candidate);
    }
  }
  return out;
}

export async function onRequest({ request, env, next }: PagesContext): Promise<Response> {
  const response = await next();
  if (response.status !== 404) return response;
  if (request.method !== "GET" && request.method !== "HEAD") return response;

  const url = new URL(request.url);
  for (const candidate of legacyTargets(url.pathname)) {
    const target = new URL(candidate, url.origin);
    const probe = await env.ASSETS.fetch(new Request(target, { method: "HEAD" }));
    if (probe.ok) {
      return new Response(null, {
        status: 301,
        headers: { Location: target.pathname, "Cache-Control": "public, max-age=86400" },
      });
    }
  }
  return response;
}
