# Little Prince reading companion

**Goal:** Apply the approved four-section book layout to «Маленький принц», preserving its illustrations and chapter boundary.

**Architecture:** Extract the existing Master workspace into a shared curated-book workspace with book-specific editorial copy. Reuse cast, illustrated atlas, discussion, local notes and private TXT search. Other works retain their navigation.

**Spec:** User handoff in this chat; docs/design/listoria/2026-12-04-book-page-prototype.md.

## Constraints
- Local implementation and preview only. No deployment or production progress changes.
- Last fully read chapter is the inclusive boundary; rewind removes future material and selections.
- Preserve existing art. The B-612 picture contains the rose and three volcanoes, so this illustrated place opens at chapter 9.
- No full book text, secrets, dependencies or services added.

## Tasks
- [x] Add failing regression checks for four-section routing, old links, contextual cast/atlas, chapter safety and prepared discussions.
- [x] Share the existing workspace and atlas; supply Little Prince introduction, author, chapter count and reading pointers.
- [x] Correct early leaks in the curated dataset, link events to places/people and provide grounded topics through chapter 27.
- [x] Verify tests, types, webpack build, local desktop/mobile navigation, images, chapter boundaries, rewind and local records.
- [x] Record evidence and show the local result without publishing.

## Review focus
- No B-612 identity at chapter 2, rose/departure at chapter 8, geographer at chapter 13, or late snake interpretation at chapter 17.
- No well-water interpretation before chapter 25; future chapter titles stay numbered only.
- Book-specific author and chapter count; Master keeps its current content.
- Selections and discussion context clear on chapter changes, including forward again after a rewind.
- Notes keep their original chapter through edits, trash and restoration; room links open the exact note.
