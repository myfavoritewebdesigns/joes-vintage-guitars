#!/usr/bin/env node
/**
 * check-hidden-prices: every price in a page's hidden FAQ markup must also be on the page.
 *
 * Why: on 2026-12-24 the Duo Jet and Firebird posts still told Google an old price in
 * their FAQPage JSON-LD after the visible answer had changed. Readers saw one price and
 * search engines another. This reads the BUILT dist/ output and fails the pull request
 * when an FAQ answer in JSON-LD carries a dollar amount the visible page does not.
 *
 * Usage: node scripts/check-hidden-prices.mjs [--dist <dir>]
 * Exit codes: 0 all match, 1 a hidden price is not on its page, 2 no built pages.
 * Allowlist: HIDDEN_OK below, "route|amount", for a judged exception.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as cheerio from "cheerio";

const HIDDEN_OK = new Set([]);

/** Dollar amounts as plain numbers: "$5,400", "$1.2 million", "8,000 to 14,000 dollars", "$5k", "$8 to 14k". */
export function amounts(text) {
  const out = new Set();
  const t = text.replace(/\u00a0/g, " ");
  const num = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?`;
  const unit = String.raw`\s?(?:k\b|thousand\b|million\b|m\b)?`;
  const add = (raw, u = "") => {
    const scale = /k|thousand/i.test(u) ? 1e3 : /m/i.test(u) ? 1e6 : 1;
    out.add(Math.round(Number(raw.replace(/,/g, "")) * scale * 100) / 100);
  };
  const range = String.raw`(?:\s?(?:to|and|or|-|\u2013|\u2014)\s?\$?(${num})(${unit}))?`;
  for (const m of t.matchAll(new RegExp(String.raw`\$\s?(${num})(${unit})${range}`, "gi"))) {
    add(m[1], m[2]);
    // The second half of a range counts only when it is a price too, not "$500 to 3 buyers".
    if (m[3] && (m[0].lastIndexOf("$") > 0 || m[3].includes(",") || m[4].trim())) add(m[3], m[4]);
  }
  for (const m of t.matchAll(new RegExp(String.raw`(?:(${num})\s?(?:to|and|or)\s?)?(${num})(${unit}) dollars\b`, "gi"))) {
    if (m[1]) add(m[1]);
    add(m[2], m[3]);
  }
  return out;
}

function faqAnswers(node, found = []) {
  if (Array.isArray(node)) node.forEach((n) => faqAnswers(n, found));
  else if (node && typeof node === "object") {
    const answer = node.acceptedAnswer;
    if (answer) for (const a of [answer].flat()) if (typeof a.text === "string") found.push({ q: String(node.name ?? ""), text: a.text });
    Object.values(node).forEach((n) => faqAnswers(n, found));
  }
  return found;
}

/** Hidden FAQ amounts that the visible page does not show. */
export function mismatches(html) {
  const $ = cheerio.load(html);
  const answers = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try { faqAnswers(JSON.parse($(el).text()), answers); } catch { /* check-copy reports broken JSON-LD */ }
  });
  if (!answers.length) return [];
  $("script, style, noscript, template").remove();
  $("br, p, li, td, th, div, h1, h2, h3, h4, dd, dt, summary").after(" ");
  const visible = amounts($("body").text().replace(/\s+/g, " "));
  const bad = [];
  for (const { q, text } of answers) {
    const plain = cheerio.load(text).text().replace(/\s+/g, " ");
    const missing = [...amounts(plain)].filter((n) => !visible.has(n));
    if (missing.length) bad.push({ q, missing });
  }
  return bad;
}

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? pages(join(dir, e.name)) : e.name.endsWith(".html") ? [join(dir, e.name)] : []);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const i = process.argv.indexOf("--dist");
  const dist = i > 0 ? process.argv[i + 1] : join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
  const files = existsSync(dist) ? pages(dist) : [];
  if (!files.length) { console.error(`No built pages in ${dist}. Run the build first.`); process.exit(2); }
  let failed = 0;
  for (const f of files) {
    const route = "/" + relative(dist, f).split(sep).join("/").replace(/index\.html$/, "");
    for (const { q, missing } of mismatches(readFileSync(f, "utf8"))) {
      const left = missing.filter((n) => !HIDDEN_OK.has(`${route}|${n}`));
      if (!left.length) continue;
      failed++;
      console.error(`${route}\n  FAQ: ${q}\n  In the hidden answer, not on the page: ${left.map((n) => "$" + n.toLocaleString("en-US")).join(", ")}`);
    }
  }
  console.log(`check-hidden-prices: ${files.length} pages, ${failed} mismatched answer${failed === 1 ? "" : "s"}.`);
  process.exit(failed ? 1 : 0);
}
