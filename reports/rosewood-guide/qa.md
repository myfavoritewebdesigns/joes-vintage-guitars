# Rosewood Guide: Validation And QA Gate

Date: December 10, 2026. Mode: New / Blog. Scope: vintage guitars, with general U.S. export guidance. Draft for Joe's review; no publication approval recorded.

## Required Repository Checks

| Check | Result |
|---|---|
| `pnpm install --frozen-lockfile` | PASS; lockfile unchanged. Repository pins pnpm 11.7.0; host executable is 11.25.0. |
| `pnpm run build` | PASS; 484 pages. Reused 19,865 existing image-cache entries before the first build. |
| `pnpm exec astro check` | PASS; 465 files, 0 errors, 0 warnings, 92 existing hints. |
| `pnpm run audit:copy` | PASS; 484 pages, 0 hard fails; 815 existing report-only warnings. |
| Forbidden `/images/blog/` body-source pattern across `src/content/blog` | PASS; zero matches. New article has 30 Markdown image placements inside figures, zero raw img tags. |
| Image URLs and source integrity | PASS for all 31 article photo placements including hero: `/_astro/` URLs and srcsets resolve; 29 copied originals byte-identical to sources; no requested photo width exceeds its source. Two unchanged shared Reverb SVG icons use `/images/reverb-icon.svg`, not the photo pipeline. |
| Licensed photo schema | PASS; 31 licensed ImageObject contentUrl values match rendered img sources. |
| Internal links | PASS; all 38 unique site-root links on the rendered page resolve, including fragments. All 13 unique article-body destinations exist in dist. |
| TOC and FAQ | PASS; 13 heading targets, mobile Sections menu opens/closes and jumps correctly; 10 FAQ answers of 48-50 words match visible text and one FAQPage block exactly. |
| Metadata | PASS; one H1; title tag 53 characters; meta description 151 characters. |
| AI-tell scanner, `--policy longform` | PASS; zero BAN. One WARN for two tables, both expressly requested by the user. |
| Word/photo count | 4,707 visible article words including headings, captions and FAQ, excluding shared byline/nav/author/footer. 29 distinct originals, 30 body placements (1976 back repeated for comparison), and one hero composite of two already counted originals. 30 stored image assets. Completeness scanner counts 4,842 including additional template text; both counts are within the brief. |

## Rendered Checks

- Desktop 1440px and phone 390px screenshots inspected: hero, paired Brazilian backs, fingerboard comparisons, table and mobile stacking. No page overflow, broken images or browser exceptions.
- Mobile table scroll regions tested with keyboard ArrowRight, not just a mouse; both table structures remain semantic HTML.
- axe-core at 1920px/390px: **zero article violations** at both sizes, and zero full-page mobile violations. Full-page desktop reports one existing shared-header “Call Me!” contrast issue, foreground `#be4b25` on `#682412`; this unchanged header is outside the authorized content/link scope.
- Live-diff checks of all three inbound-link pages: **zero must-fix findings**, no changed headings or image counts, no broken assets. Each reports the same two existing Reverb SVG icons without width/height.
- Existing page source diff: one added contextual sentence in each requested page. `SellMyMartinFinal.astro` receives one named slot to place that sentence beside the existing tonewood card. `[slug].astro` adds only this slug to the existing licensed-photo wrapper. No existing article copy, title, heading or URL changed.
- The serial page at the current base has no Brazilian cutoff paragraph. Its one link is placed beside “Use Features To Check The Serial Date,” immediately before the existing dating-features table.
- Completeness scanner: WHOLE with recorded review/FAQ-placement exceptions and a TOC detector exception. The scanner does not recognize the template's floating TOC; its 13 targets and mobile control were independently checked. The actual byline and author box link `/about-me/`; the scanner's summary happens to select the telephone link from that box.

## QA_GATE.md Report

| Gate | Result And Evidence |
|---|---|
| 1. Robotic Phrase Bouncer | PASS; final longform scan zero BAN; manual review and independent sidecheck completed. Table warning is explicitly authorized. |
| 2. Fact Citation Tracer | PASS for draft provenance under the brief's permission to add named researched facts. `sources.md` maps claims; `existing-rosewood-ledger.json` preserves existing rosewood passages. Historical disagreements remain publication-review items, not silently resolved facts. |
| 3. Jurisdiction/Scope Firewall | PASS for the written scope: maker/model/part distinctions preserved; general U.S. export guidance sends readers to destination authorities and gives no transaction-specific legal ruling. |
| 4. Retired | RETIRED. |
| 5. Retired | RETIRED. |
| 6. Link Inventory And Intent | PASS; 14 body links, three conversion and eleven informational; template adds linked author/about destination. Dist checks pass; configured flagship Maps link present. |
| 6b. Outbound Authority | EXCEPTION to five-link default: botany, controlled testing, separate maker histories and trade rules require separate supporting sources. Three explained resource entries present. |
| 7. Local-Entity / Anti-Doorway | N/A for this nonlocal identification blog. |
| 8. Dash Sweep | PASS; zero em/en dashes in authored copy. |
| 9. Heading Check | PASS; every word initially capitalized, no skipped article heading levels, no repeated heading template three times. |
| 10. Uniqueness | PASS; dated first-party comparison gallery and component inspection lessons add substance beyond existing model guides. |
| 11. Plagiarism | PASS for manual paraphrase review. **External plagiarism scan still owed: YES.** No external service run is claimed. |
| 12. Frontmatter / Sign-Off | Astro frontmatter PASS. Generic module publication sign-off remains PENDING; reviewer metadata is in `editorial-review.json` rather than adding unsupported fields to site content schema. No writer self-approval. |
| 13. GEO / Substantive Contribution | PASS; answer first, 29 identified/dated photographic examples with text observations, maker/part chart, extract-versus-surface test distinction, safe inspection checklist. |
| 14. Imagery Authenticity | PASS; supplied and existing shop photographs only; all selected photos inspected; originals retained; hero joins two originals without crop, resizing or recoloring. |
| 15. SME Questions | EXCEPTION: the explicit requested conflict/caption checklists and exact photo wish list are the owner-review material. No fabricated stories, expert quotes, additional dollar estimates or Joe sale prices. |
| 16. Rendered Completeness | PASS with documented quota/detector exceptions; resources, TOC, byline, matching FAQ schema and closing appraisal CTA present. |
| 17. Four Writing Databases | **GAP:** technical registry present and used; company-db remains a scaffold missing locality/professional/practice records. User's explicit identified photographs and existing site process pages provide scoped context for this requested draft. Not represented as a complete four-database pass. |
| 18. Semantic Coverage / Competitor Length | **NOT RUN:** `mfwd-debug-tooling` inaccessible; `semantic_coverage.py` absent from available checkouts. Manual brief coverage and independent comparison to four external pages completed, but not substituted for the named scanner. |
| Independent Blog Sidecheck | Initial HOLD for Gibson bridge scope, omitted price qualifiers/dates and metadata length; all actionable findings subsequently resolved in read-only recheck. See `sidecheck.md`. |
| Independent Rendered Read | **SHIP at draft stage**, on source SHA-256 `4dff761a9758824346ed39c53e8d251eeca9ab2f8fde4692adcb25bb3121ad24`; no glaring factual issues or required content fixes. See `final-read.md`. This is not a completed publication gate. |
| Second Model Family | Not checked; no second family available in this session. The regulatory/value content therefore retains the writing system's incomplete final publication-read status. |

**Overall publication status: DO NOT SHIP.** Joe's conflict/caption review, named human read and any required professional sign-off remain pending; database and semantic-tool gaps are explicit. The requested deliverable is a draft PR, not publication approval.

## Brief Coverage And Departures

- Covered: both scientific names; overlapping colors and grain; plain Brazilian trap; dated Martin body photos; Fender slab/veneer and Gibson components; maker chart; interior/laminate inspection; lookalikes; pore/scent/extract limits; tap-tone limits; dated market groups; CITES milestones; owner photo checklist; all ten requested FAQs.
- All three primary phrase topics appear naturally; exact “how to tell Brazilian rosewood from Indian rosewood” appears in the first H2 and “how to identify Brazilian rosewood” in the tests introduction. The remaining keyword topics are covered without forcing awkward noun strings or duplicating FAQ questions.
- No verified early-1970s D-28 back or unfinished-interior wood pair was supplied. Used the 1976 000-45 with an explicit model/year distinction and an accurately captioned neck-block photo; exact missing shots are in the wish list.
- No exact first Indian D-28 serial, exact Brazil embargo year, universally decisive appearance/scent test, unverified Japanese-copy species generalization, or unsupported wood-origin/quality claim added.
- Draft source and originals are local artifacts; private Drive download URLs are excluded from the repository and PR.
