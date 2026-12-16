// Photo license check over every built page (run after `pnpm run build`).
//
// Fails (exit 1) on either of the two silent failures of Google's Licensable
// images feature:
//   1. MISSING: a content photo inside <main> with no licensed ImageObject whose
//      contentUrl equals its rendered src.
//   2. ORPHAN: a licensed ImageObject whose contentUrl equals no rendered
//      <img src> on the same page (Google ignores it).
// Photos in the body of an owner story post (category museum-original-owners)
// that have no license are HELD, not missing: those bodies mix Joe's photos with
// the family's, and only Joe can say which are his.
//   3. DENIED: a permissive license on a photo marked as not Joe's to license
//      (data-license="none", or the hero of a heroImageLicensed: false post).
// "Content photo" is the shared rule in src/lib/contentPhotoRule.mjs, the same
// one the layout uses to emit the nodes.
//
// Usage:
//   node scripts/verify-image-license.mjs              every dist/**/index.html
//   node scripts/verify-image-license.mjs <slug> ...   only those pages ("" = home)
//   --quiet   print only the totals and failing pages
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { load } from "cheerio";
import {
  isHeldOwnerStoryPhoto,
  isLicensableContentPhoto,
  isOptedOutFile,
  licensedImageObjects,
  toPath,
} from "../src/lib/contentPhotoRule.mjs";

const DIST = process.env.LICENSE_DIST || "dist";
const args = process.argv.slice(2);
const quiet = args.includes("--quiet");
const slugs = args.filter((a) => a !== "--quiet");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return name === "index.html" ? [p] : [];
  });
}

if (!existsSync(DIST)) {
  console.error("No dist/ folder. Run `pnpm run build` first.");
  process.exit(2);
}

const files = slugs.length
  ? slugs.map((s) => join(DIST, s.replace(/^\/|\/$/g, ""), "index.html"))
  : walk(DIST);

let pages = 0;
let photos = 0;
let nodes = 0;
let missing = 0;
let orphans = 0;
let denied = 0;
let held = 0;
let ldErrors = 0;
const failing = [];

for (const file of files) {
  const route = "/" + relative(DIST, file).split(sep).join("/").replace(/index\.html$/, "");
  if (!existsSync(file)) {
    failing.push({ route, lines: ["NO HTML"] });
    continue;
  }
  pages++;
  const $ = load(readFileSync(file, "utf8"));

  const rendered = new Set($("img").toArray().map((el) => $(el).attr("src")).filter(Boolean));
  const blocks = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      blocks.push(JSON.parse($(el).text()));
    } catch {
      ldErrors++;
    }
  });
  // Brand marks carry the restrictive brand terms (/photo-license/#brand-assets)
  // and describe the logo file itself, not a rendered content photo.
  const licensed = licensedImageObjects(blocks).filter(
    (n) => !String(n.acquireLicensePage).includes("#brand-assets")
  );
  const licensedPaths = new Set(licensed.map((n) => toPath(n.contentUrl)));

  const lines = [];
  const seen = new Set();
  $("main img").each((_, el) => {
    if (!isLicensableContentPhoto($, el)) return;
    const src = $(el).attr("src");
    if (seen.has(src)) return;
    seen.add(src);
    if (isHeldOwnerStoryPhoto(route, src) && !licensedPaths.has(toPath(src))) {
      held++;
      return;
    }
    photos++;
    if (!licensedPaths.has(toPath(src))) {
      missing++;
      lines.push(`MISSING ${src}`);
    }
  });
  // Photos the page marks as not Joe's to license (data-license="none", or the
  // hero of a heroImageLicensed: false post) must carry no permissive license.
  const optedOut = new Set();
  $("img").each((_, el) => {
    const src = $(el).attr("src");
    if (src && ($(el).closest('[data-license="none"]').length || isOptedOutFile(src))) optedOut.add(toPath(src));
  });
  const nodePaths = new Set();
  for (const n of licensed) {
    const p = toPath(n.contentUrl);
    if (nodePaths.has(p)) continue;
    nodePaths.add(p);
    nodes++;
    if (optedOut.has(p) || isOptedOutFile(p)) {
      denied++;
      lines.push(`DENIED  ${n.contentUrl} (marked as not Joe's to license)`);
    }
    if (!rendered.has(p) && !rendered.has(n.contentUrl)) {
      orphans++;
      lines.push(`ORPHAN  ${n.contentUrl}`);
    }
  }
  if (lines.length) failing.push({ route, lines });
}

for (const f of failing) {
  console.log(`\n${f.route}`);
  for (const l of quiet ? f.lines.slice(0, 3) : f.lines) console.log(`  ${l}`);
  if (quiet && f.lines.length > 3) console.log(`  ... ${f.lines.length - 3} more`);
}

const covered = photos - missing;
console.log("\n=== Photo license check ===");
console.log(`pages: ${pages}`);
console.log(`content photos: ${photos}, licensed: ${covered} (${photos ? ((covered / photos) * 100).toFixed(1) : "100.0"}%), missing: ${missing}`);
console.log(`owner story photos held for Joe (not counted above): ${held}`);
console.log(`licensed nodes (unique per page): ${nodes}, orphan: ${orphans}, on photos marked not Joe's: ${denied}`);
if (ldErrors) console.log(`JSON-LD blocks that did not parse: ${ldErrors}`);
console.log(`pages failing: ${failing.length}`);
process.exit(missing === 0 && orphans === 0 && denied === 0 && ldErrors === 0 && failing.length === 0 ? 0 : 1);
