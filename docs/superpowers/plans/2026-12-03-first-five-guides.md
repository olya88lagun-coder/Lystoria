# First five companion guides implementation plan

**Goal:** Extend the approved catalog with Pride and Prejudice, Flowers for Algernon (novel), Interstellar, Inception and Sherlock (BBC, 2010).

**Architecture:** Reuse existing work pages, covers, bookmarks and notes. Public editorial guides contain only introductory character roles, thematic reading/viewing advice and original reflection questions; no plot recap or ending. They are free and separate from access-controlled illustrated worlds. Keep existing worlds and entitlements unchanged.

**Tech stack:** Next.js, React, TypeScript, Vitest. No new dependencies.

**Scope:** The user approved the first batch after reviewing the shortlist. Implement in the current checkout and provide a local preview; publication remains a separate step. Use existing typographic cover rendering with distinct palettes. Do not claim these covers are illustrations or these guides are chapter-by-chapter analyses.

## Tasks

- [x] Add five works and a typed public `StoryGuide` registry in `src/lib/story-guides.ts`, with source URLs and coverage notes. Test catalog classification, public guest availability and separation from paid worlds.
- [x] Add a free `WorkGuide` panel and guide-first navigation for these works in `work-workspace.tsx`. Hide nonexistent illustrated-world tabs for works without worlds. Test free rendering and absence of world gates.
- [x] Label guide materials and free access in the catalog. Clarify that ungrounded AI chat does not provide guaranteed spoiler boundaries.
- [x] Run the full Vitest suite, production webpack build and desktop/mobile browser checks. Record results, commit exact files, leave production untouched.

## Execution notes

Implemented in the current checkout. An independent read-only review found a remaining pre-bookmark spoiler guarantee in the companion copy; corrected it, added a rendering regression check, and removed the guarantee badge from works without worlds. Reviewer confirmed the correction. Flowers for Algernon uses an «Отчёт» bookmark label while retaining the existing bookmark storage format. No new images were generated; covers use the established typographic component and individual palettes.

## Review focus

- Guide content is available at the beginning and must not disclose later events.
- A missing guide must preserve the basic-card behavior.
- `?tab=cast` on a guide-only work must fall back to an available tab.
- Existing world grants must not be expanded by catalog metadata.
- Book translations have differing section numbering; do not invent a chapter grid for Flowers for Algernon.

## Content sources

- Pride and Prejudice: https://www.gutenberg.org/cache/epub/1342/pg1342-images.html
- Flowers for Algernon: https://danielkeyesauthor.com/algernon.html
- Interstellar: https://www.paramount.com/movies/interstellar (168-minute runtime on official page)
- Inception: https://filmeducation.org/pdf/resources/secondary/Inception.pdf (148 minutes; 2010; Nolan)
- Sherlock: https://hartswoodfilms.co.uk/productions/sherlock-series-1/ (2010 BBC series)
