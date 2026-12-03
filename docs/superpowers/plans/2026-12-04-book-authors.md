# Authors inside Books

**Goal:** Add the ten authors of the current book catalog, with concise biographies, reading observations and links to only the books actually available in Lystoria. User approved this scope; portraits are deferred and publication is a separate step.

**Architecture:** Public `authors.ts` registry maps stable author IDs to explicit book IDs. Reuse existing book covers and catalog styling. Directory `/catalog/books/authors`, author pages `/catalog/books/authors/[id]`; await Next route params. `BooksNavigation` keeps authors within Books. Add author links to book cards and book work headers; film/series creators remain plain text.

## Tasks

- [x] Write acceptance tests: ten unique authors, exactly one association for each catalog book, no screen adaptations, no dead work IDs, directory/detail rendering and book-only entry point.
- [x] Research and write original concise biographies for Bulgakov, Dostoevsky, Pushkin, Austen, Bronte, Orwell, Rowling, Keyes, Saint-Exupery and Backman; include primary/institutional sources and three editorial reading observations each. No unverified quotes or work endings.
- [x] Implement directory, author page, metadata, shared book navigation and contextual links. Use existing typography, dark green and paper surfaces; no fake portraits or placeholder image boxes.
- [x] Run full tests/build and desktop/mobile navigation checks, including unknown author 404. Record QA, commit locally and leave production unchanged.

**Execution:** Implemented in the existing checkout on `codex/book-authors`, based on the published main. Independent read-only review found no actionable defects. All biographies have source links; reading observations are explicitly labeled editorial. Current book-cover thumbnails provide visual anchors without pretending to be author portraits.

## Review focus

Books are associated by IDs rather than display names. Do not include Harry Potter film among Rowling's catalog books. Display only current catalog books, not a pretend full bibliography. Do not assert new personal facts about living authors beyond verified public bios. Links work without client storage or access grants. Longer author names remain readable on mobile.
