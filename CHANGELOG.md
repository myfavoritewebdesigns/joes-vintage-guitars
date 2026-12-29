# Changelog

Releases to https://www.joesvintageguitarsaz.com, newest first, so a ranking move can be read
against what changed that day. Design decisions and their reasons live in the Decision log in
`CLAUDE.md`.

## 2026-12-29

- **Nine dead guide addresses.** Nine live guides now also answer at their address without `/post/`,
  such as `/1959-gibson-es-335-authentication-guide/`. Bing still asked for those addresses and got a 404.
  No page changed.

## 2026-12-28

- **A check on hidden prices.** A release now stops when a price in a page's hidden FAQ data is not
  on the page itself, the mix-up fixed on the Duo Jet and Firebird posts on December 24. Nothing on
  the site changed.

## 2026-12-24

- **Stronger spam checks on the site's three forms.** The contact forms, the photo upload on
  `/thank-you/` and the emailed Fender dating report now share one set of server checks. A visitor
  who just sent a contact form still adds photos without a second "I'm human" box. Asking for a
  dating report now needs that box, and so does sending photos on a later visit. No page copy, title
  or date changed. After this goes live, send one test lead, one test photo and one test report.
- **Old prices corrected in two posts' FAQ markup.** On the Gretsch Duo Jet and Gibson Firebird
  history posts, the "what is it worth" answer in the FAQ data now matches the answer shown on the
  page. The October 29 re-price missed both. Nothing visible changed and no page dates moved.

## 2026-12-23

- **Five old guide addresses redirect again.** `/vintage-gibson-l-00-value-guide/` and the old
  L-0 and L-00 authentication guide addresses returned 404. Cloudflare Pages ignored the last five
  rules in `public/_redirects`: it allows 100 wildcard rules and counts every rule after the first
  wildcard. The wildcard rules moved to the bottom, so 27 count now instead of 105. No rule was
  added, removed or retargeted, and no page changed.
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
