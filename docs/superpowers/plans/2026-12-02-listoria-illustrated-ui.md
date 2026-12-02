# Listoria Illustrated UI Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Faithfully implement the three approved illustrated screens in the existing app.

**Architecture:** Retain the server world and access boundaries. Add reusable visual primitives and a small client-safe journey metadata model filtered by bookmarks and world grants. Keep artwork separate from controls.

**Tech Stack:** Next.js, React, TypeScript, CSS, inline SVG, existing Vitest.

**Spec:** `docs/superpowers/specs/2026-12-02-listoria-illustrated-ui.md`

## Global Constraints

- No subscription promotions or changes to payment/auth logic.
- No mock user progress or unlocked spoilers.
- Use actual generated art, editable text, keyboard-accessible controls, responsive layouts.

## Review Focus

- Empty library shows no visited places.
- Bookmarks moved backwards remove future places.
- Locked worlds contribute no visited places.
- Film/series filters use story format and setting, not author nationality.
- Long names, narrow screens and large casts remain readable and operable.

### Task 1: Visual foundation and room

Files: app shell, home shelf, global CSS, visual assets; new `src/lib/reading-progress.ts`.
- [x] Add meaningful progress tests covering zero, out-of-range and multi-season bookmarks; observe failure.
- [x] Implement `readingProgress(workId, bookmark)` without importing server world content.
- [x] Separate approved artwork into backgrounds, implement shared navigation and room, retain shelf filters.
- [x] Check targeted tests and types.

### Task 2: Literary world

Files: work workspace, work cast; new character graph presentation.
- [x] Preserve existing bookmark and API handling; support direct tab links from the room.
- [x] Implement panoramic work header and parchment tabs.
- [x] Use large selectable portrait nodes and relations from the existing filtered graph; anonymous future silhouettes.
- [x] Check keyboard selection, empty world, large casts and existing spoiler tests.

### Task 3: Personal journeys and navigation destinations

Files: new journey model/tests, map component, journeys page, diary page and games page.
- [x] Add tests for empty library, backward bookmarks, access denial and format filters; observe failure.
- [x] Implement `visitedJourneys(progress, canAccess, kind)` from client-safe setting metadata.
- [x] Build geographical SVG map, selectable pins, zoom, setting-era filter, actual totals and empty state.
- [x] Implement working diary navigation and daily word interaction.
- [x] Run targeted tests.

### Task 4: Verify and handoff

- [x] Run full tests, TypeScript and build; fix failures within scope.
- [x] Inspect desktop and mobile in browser, compare against all three mockups.
- [x] Record actual verification and limitations; provide reviewable branch/files and local preview.
