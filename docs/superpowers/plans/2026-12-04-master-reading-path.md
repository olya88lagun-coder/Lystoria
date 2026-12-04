# Master and Margarita reading companion

**Goal:** Implement the four-step scope accepted in chat: a clear bookmark-to-exploration path, fuller editorial content, spoiler checks, then an illustration backlog.

**Architecture:** Reuse the existing bookmark, server-filtered world payload, AI grounding and local diary. Add a small next-step component to the bookmark screen for this exemplar. No new services, subscription rules or illustrations in this stage. Local preview first; no new production publication requested.

**Approach:** Improve the existing workspace and curated dataset. A new standalone reader would duplicate navigation and contradict the companion model. A visual-only refresh would leave late chapters without material.

**Approved prototype:** User requested the four-section mockup first, then said to continue with Master and Margarita. Implement the four sections from docs/design/listoria/2026-12-04-book-page-prototype.md, a compact persistent completed-chapter editor, local TXT quote search and existing locally stored notes. Keep other works on their current workspace. Preserve old deep links. No deployment in this request.

**Ruling:** Reuse the existing note storage for quote + filename + optional comment; do not upload or persist the full book, infer chapter positions, add server quote synchronization, or send imported text to AI. Closing the file clears unsaved excerpts; saved notes remain. This avoids changing the data contract and makes privacy claims verifiable.

**Ruling:** Preserve status and optional rating under «Мои записи». Keep talk/explain histories separate behind the discussion mode selector. Keep the imported file in component memory while switching sections.

## Tasks
- [x] Add regression tests for future chapter titles, chapter-specific curated prompts, late-scene answers and rewind filtering.
- [x] Hide future chapter titles as well as hints, retaining chapter numbers and server canonical normalization.
- [x] Correct inaccurate chapter labels/hints and appearance briefs. Expand prepared explanations and discussion questions through chapter 32; keep interpretations explicitly framed.
- [x] Replace the exemplar workspace with the approved four-section layout, persistent progress, local TXT search and existing notes/status/rating. Show only hints already present in the safe payload.
- [ ] Run relevant tests, full suite, TypeScript/build and local desktop/mobile UI checks. Write prioritized illustration backlog and QA results.

## Review focus
- A bookmark means the last chapter already read, including that chapter's events.
- Going backwards removes future world content and newly suggested topics.
- No future names or events in chapter picker titles or next-step panel.
- Every suggested exemplar discussion question has prepared grounding even without AI availability.
- No fake note or chat entries created during verification.
