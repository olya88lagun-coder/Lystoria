# Authors inside Books — local QA, 2026-12-04

## Delivered

Directory `/catalog/books/authors`, ordered by Russian surname, and ten author pages under `/catalog/books/authors/[id]`. Includes short original biographies, dates/country, three editorial reading observations, sources and links to books actually available in Lystoria.

The Books catalog now has a local Books/Authors navigation. Author names link from book catalog cards and book work headers. Film and series creators remain plain text, and the Harry Potter film is not included on Rowling's page. Existing catalog filters, worlds, grants and saved-progress behavior are unchanged.

No portraits generated or placeholder portrait boxes added. Existing book-cover thumbnails are used as visual anchors. Portraits remain the next illustration phase.

## Validation

- Acceptance tests observed failing before implementation, then passed.
- Full Vitest: **48 files, 182 tests passed**.
- `npx next build --webpack`: passed, including TypeScript. Directory and ten author pages prerendered.
- `git diff --check`: passed.
- Independent read-only review: no actionable defects.
- Browser: `/catalog/books` still renders ten books; Authors link opens the nested directory.
- Browser at 1440×1000: directory, biography, reading observations and book section are readable.
- Browser: author → Little Prince → author loop works; work header links to the correct author.
- Browser at 390×844: directory and the long-name Saint-Exupery profile have no horizontal overflow. Temporary viewport reset after checking.
- Unknown author route renders the existing 404 page instead of an empty/fabricated profile.

## Editorial sources

Source links are included in `src/lib/authors.ts` and visible on each biography. Sources include the Bulgakov Museum, Culture.ru, the Presidential Library, Jane Austen's House, the Bronte Parsonage Museum, Royal Collection Trust, the Orwell Foundation, J.K. Rowling's official site, Daniel Keyes's official site, Ohio University archives, Saint-Exupery heritage chronology and French military archives, Norstedts, and Simon & Schuster. No direct quotations were used. The observations on reading are Lystoria editorial interpretation, separate from sourced biographical facts.

## Handoff

Preview: http://127.0.0.1:4319/catalog/books/authors

Branch: `codex/book-authors`. No push, merge or deployment. Production remains at the previously published catalog-and-covers release.
