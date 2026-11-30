# Changelog

Releases to https://www.joesvintageguitarsaz.com, newest first, so a ranking move can be read
against what changed that day. Design decisions and their reasons live in the Decision log in
`CLAUDE.md`.

## Unreleased (preview, awaiting Joe's approval)

- **Old WordPress original image addresses work again.** 354 original upload files copied byte for
  byte from the retired WordPress server into `public/wp-content/uploads/`, so 323 of the 325 old
  `/wp-content/uploads/...` original image addresses serve the original photo again (status 200).
  The old resized and `.webp` copies (about 3,500 addresses) are covered by the next entry.
  No page content changes. Ships alone.
- **Old resized and `.webp` image addresses redirect to their original.** A Pages Function on
  `/wp-content/uploads/*` 301s an old size variant or `.jpg.webp` copy to the original photo when
  the address itself has no file. Existing files are served unchanged. Ships with the entry above.
