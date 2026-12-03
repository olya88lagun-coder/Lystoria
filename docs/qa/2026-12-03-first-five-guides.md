# First five guides — local QA, 2026-12-03

## Delivered

Five new entries: Pride and Prejudice (1813), Flowers for Algernon (1966 novel), Interstellar (2014), Inception (2010), Sherlock (BBC, 2010). Catalog now has 12 available works: 5 books, 4 films and 3 series. Upcoming entries remain separate.

Each new entry has a free introductory guide: original editorial introduction, initial character roles, three thematic observation notes, three reflection questions and source links. All public content is limited to the premise; no endings or episode solutions. Sources may contain spoilers and are placed in a collapsed disclosure with a notice. These are introductory guides, not chapter-by-chapter analyses or illustrated worlds.

Guide-first pages expose Guide, Bookmark, Discuss and Notes. Nonexistent cast/atlas/dossier sections are hidden on works without worlds. Direct requests for unsupported tabs fall back to the guide. Existing illustrated worlds and access rules are preserved.

AI companion copy now distinguishes general-knowledge conversations from prepared world discussions, including before the first bookmark. No spoiler guarantee is offered for the new works. Bookmarks and notes reuse the existing implementation; the Algernon novel labels the book position as an «Отчёт».

## Verification

- Full Vitest suite: 45 files, 175 tests passed.
- Final `npx next build --webpack`: passed, including TypeScript.
- `git diff --check`: passed.
- Independent read-only review: one incorrect spoiler promise fixed; reviewer confirmed correction, no remaining findings.
- Browser: catalog filter «Путеводитель» returns 5 of 12; all five detail pages render three observation themes with no horizontal overflow.
- Browser: desktop guide at 1440×1000, mobile guide at 390×844. Mobile layout has no horizontal page overflow; world tabs retain their existing horizontal scrolling behavior.
- Browser: «Сохранить мысль» opens Notes and updates `?tab=diary`; Sherlock chat at the beginning shows the corrected limitation notice.
- No test note or new bookmark was saved into the visitor's existing profile. Automated tests cover the report field and route fallback.

## Limits and handoff

- Covers are typographic, using the established component with five different palettes. No new illustrated cover images or full worlds were created.
- Detailed chapter/episode analysis, author pages and the rest of the proposed 25-work list are subsequent batches.
- Preview: http://127.0.0.1:4319/catalog?level=guide
- No push, merge or production deployment performed.
