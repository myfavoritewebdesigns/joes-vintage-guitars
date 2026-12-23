# Changelog

Releases to https://www.joesvintageguitarsaz.com, newest first, so a ranking move can be read
against what changed that day. Design decisions and their reasons live in the Decision log in
`CLAUDE.md`.

## 2026-12-23

- **Five old Gibson L-0 and L-00 addresses redirect again.** Cloudflare Pages reads at most 100
  wildcard or placeholder rules, and counts every line after the first one. Five plain rules at the
  bottom of `public/_redirects` were past that line and answered 404 (the Dec 16 sitemap release
  added one line and pushed the fifth over). All 27 wildcard rules now sit last. Same rules, same
  targets.
- **Old prices removed from two posts' hidden FAQ data.** The Gretsch Duo Jet and Gibson Firebird
  "what is it worth" answers in the markup now match the text on the page. Nothing visible changed
  and no page dates moved.
- **Fixed the TikTok link sitewide.** The header, phone menu, footer and the business entry's
  `sameAs` pointed to `@joesvintageguitar`, an account that doesn't exist. They now point to
  Joe's real account, `@joesvintageguitars`. One address in `src/config/site.ts`, two lines. A
  broken-link fix, so it ships alone and at once. No page dates moved.
- **Removed the last bare Product item, on `/videos/where-to-find-fender-serial-numbers/`.** The
  video's `about` list called the Fender Jaguar a `Product` with no offer, review or rating, which
  Google flags as a product snippet error. It is now a `Thing` with the same name and Wikipedia
  link. Schema only, no visible change, no page date moved.

## 2026-12-21

- **Removed three bare Product items from the sitewide business schema.** The 2026-12-16 schema
  cleanup (PR #342) added a `seeks` list to the MusicStore node in `Layout.astro` with three
  `Product` items carrying only a name ("Vintage guitars", "Vintage amplifiers and effects",
  "Guitar collections"). Google read them as product snippets and flagged each one on every
  recrawled page ("Either offers, review, or aggregateRating should be specified"). The list is
  gone; nothing else in the business entry changed. Schema only, no visible change, no page dates
  moved. Ships alone as a fix to a broken change.

## Unreleased (preview, awaiting Joe's approval)

- **Old WordPress original image addresses work again.** 354 original upload files copied byte for
  byte from the retired WordPress server into `public/wp-content/uploads/`, so 323 of the 325 old
  `/wp-content/uploads/...` original image addresses serve the original photo again (status 200).
  The old resized and `.webp` copies (about 3,500 addresses) still 404 and need a separate change.
  No page content changes. Ships alone.
