# Illustrated catalog covers — local QA, 2026-12-04

## Delivered

19 original raster cover illustrations, generated separately with the built-in `image_gen.imagegen` tool. Final assets are 768×1024 WebP files at quality 85 in `content/media/brand/covers/`. Existing covers for Master and Margarita, The Little Prince, Harry Potter (film), Friends, Beartown and Chernobyl are unchanged.

All 25 available works now have an image cover. The new work paths use the established `/brand/covers/` presentation and `/api/media/` serving route. Title/creator lettering stays in HTML for readability; the artwork leaves a dark quiet title area. Cover scenes use premise-level motifs and avoid later plot solutions. Harry Potter book and film have distinct artwork.

## Validation

- Inspected a contact sheet of all 19 new illustrations for subject, cohesion, empty title area, unintended text and plot reveals. No regeneration needed.
- Cover asset test observed failing before integration, then passed.
- Full Vitest suite: **47 files, 179 tests passed**.
- `npx next build --webpack`: passed, including TypeScript.
- `git diff --check`: passed.
- Desktop browser 1440×1000: all 25 catalog cover images loaded, no broken images. New illustrations and live titles render together correctly.
- Mobile browser 390×844: Harry Potter book cover, its long title and the separate film result render without horizontal overflow. Temporary viewport was reset after checks.
- Existing Dockerfile explicitly copies `content/` into the runtime image; no packaging change was needed.
- No saved visitor bookmarks or notes were altered.

## Reproduction and handoff

- Full prompts: `docs/art/2026-12-04-cover-prompts.json`.
- Original generated source paths and final assets: `docs/art/2026-12-04-cover-provenance.json`. Original PNGs remain in their generated-images folder.
- Asset conversion: `node scripts/prepare-cover.mjs <work-id> <generated-png-path>`; refuses to overwrite an existing cover.
- Contact sheet: `node scripts/cover-contact-sheet.mjs`, output `outputs/2026-12-04-covers-contact.webp` (ignored review artifact).
- Preview: http://127.0.0.1:4319/catalog

No CLI/API image-generation fallback was used. No push, merge or production deployment performed.
