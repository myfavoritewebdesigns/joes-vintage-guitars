# Magazine Layout Revision

December 10, 2026. Joe requested the magazine presentation used by the newer blog stories. This revision updates the existing draft PR.

## Presentation

The One Owner 1960 Telecaster and Alexandria 1965 Stratocaster story layouts supplied the design references: large Oswald headlines, warm paper colors, rust accents, wide photographs and italic captions. The rosewood guide now has a large two-color cover headline, a labeled full-width comparison photograph, a narrow text column within wide galleries, larger chapter headings, quieter photo captions and a ruled sticky contents sidebar. The official header and contact footer remain, with footer navigation wrapping at tablet widths.

The mobile layout stacks photo pairs and retains the Sections button, all thirteen anchors and keyboard-scrollable tables. Image sizes now describe the wider galleries accurately; no transform exceeds an original's dimensions. All styling is limited to the rosewood page.

## Content Preservation

- Normalized visible article body is character-for-character identical to the previous reviewed draft.
- 4,707 article words; 29 distinct original photographs; 30 body placements plus one hero composite.
- All original files match their source bytes. Captions, FAQs, source claims, links and the unknown-year photo exclusion are unchanged.
- Current Markdown SHA-256: `0b3b2ceb57e2a3336f2c2a1c24b6e11f8812b74795e756c831e599fd5a098c5b`. The changed source hash reflects HTML section wrappers and moving presentation styles into the dedicated CSS file.
- The independent content reviews in sidecheck.md and final-read.md describe the previous source revision. They are retained as historical reviews, not represented as a new visual review.

## Validation

- Production build: 484 pages; passed.
- Astro check: zero errors, zero warnings, 92 pre-existing hints.
- Copy audit: zero hard failures, 815 pre-existing warnings.
- Responsive checks: 320, 390, 600, 768, 1024, 1280, 1349, 1350, 1440 and 1920 pixels; no horizontal page overflow or missing photographs. Sidebar clears the cover and article; sticky position checked at desktop widths.
- Screenshots visually inspected at phone, tablet and desktop widths.
- Accessibility: zero page and article violations on desktop and mobile. The navigation has a solid background matching the cover band; the small Call Me label uses the brand tan for readable contrast.
- Mobile contents open/close and anchor jump pass; table arrow-key scrolling passes.
- One H1, ten matching FAQ answers, thirteen working heading targets, all image/link paths and all 31 licensed image nodes pass.

Publication review requirements in the original review pack remain pending. Nothing is merged.
