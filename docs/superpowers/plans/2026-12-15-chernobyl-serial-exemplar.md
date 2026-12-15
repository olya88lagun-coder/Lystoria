# Chernobyl Serial Exemplar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native) or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Raise HBO «Чернобыль» to a Prestige-class serial exemplar: 4-section workspace, progressive episode unlock, deep analyses, quiz at E05, idea + making-of in About, sources.

**Architecture:** Clone film-exemplar shell (`prestige-film-workspace`) into `ChernobylSeriesWorkspace`, but open world materials by episode bookmark (not binary full-view). Content lives in `chernobyl.ts` + `chernobyl-content.ts` + quiz; helpers in `chernobyl-workspace.ts`.

**Tech Stack:** Next.js, React, Vitest, existing World/Bookmark types.

**Spec:** `docs/superpowers/specs/2026-12-15-chernobyl-serial-exemplar-design.md`

## Global Constraints

- Scope = mini-series S01E01–E05 only; no SchoolStudy.
- Quiz unlocks at `season=1, episode>=5`; completion button only sets that bookmark.
- Endgame-only = understandingCheck; analyses use `unlockedAt`.
- About includes idea + making-of; sources include creation-process links.
- Do not add wishlist serials to WORLD_ROADMAP; do not bump `readyWorldIds` until QA path verified.
- Keep existing JPG art; optional WebP later.

## Review Focus

- E1 bookmark must not expose E05 trial spoilers in world/discuss.
- Existing E05 bookmarks unlock quiz without re-confirm label.
- Guest/no-depth still sees About + progress, not cast portraits of closed world.
- Old `?tab=cast|atlas|confusion|quiz|diary` map into 4 sections.
- Media paths stay episode-gated via existing media-access (no Prestige full-view regression for films).

---

### Task 1: Workspace helpers + content stubs

**Files:**
- Create: `src/lib/chernobyl-workspace.ts`
- Create: `src/lib/chernobyl-content.ts`
- Test: `src/lib/chernobyl-workspace.test.ts`

**Interfaces:**
- Produces: `chernobylSeriesSections`, `resolveChernobylSeriesSection(tab?)`, `chernobylEpisodeBookmark(episode)`, `chernobylCompletedBookmark()`, `canOpenChernobylQuiz(bookmark)`, `hasChernobylEpisodeProgress(bookmark)`

- [ ] **Step 1:** Failing tests for section resolve, quiz at E05 only, completed bookmark = E05
- [ ] **Step 2:** Implement helpers + About copy (idea, making-of, sources list)
- [ ] **Step 3:** Commit

### Task 2: Deepen world data + quiz

**Files:**
- Modify: `src/lib/worlds/chernobyl.ts`
- Create: `src/lib/chernobyl-quiz.ts` (optional inline)
- Modify: `src/lib/worlds/chernobyl.test.ts`

- [ ] **Step 1:** Extend roles/relations/places; 7 confusionNodes with DQ + fact/drama/interpretation prose; timeline characterIds/placeIds; understandingCheck 4+2 at ep(5); export `chernobylSources`
- [ ] **Step 2:** Tests for E1 vs E5 unlock counts and quiz presence
- [ ] **Step 3:** Commit

### Task 3: ChernobylSeriesWorkspace UI + route

**Files:**
- Create: `src/components/chernobyl-series-workspace.tsx`
- Create: `src/components/chernobyl-exemplar.test.tsx`
- Modify: `src/components/work-workspace.tsx` (route `chernobyl`)
- Modify: `src/lib/works.ts` (headerSrc if needed)
- Modify: `src/lib/catalog.ts` (materials blurb only)

- [ ] **Step 1:** Workspace with 4 sections, episode progress editor, progressive world (depth + episode progress), quiz mode gated by `canOpenChernobylQuiz`
- [ ] **Step 2:** Wire route; smoke test section labels / quiz gate
- [ ] **Step 3:** Commit

### Task 4: Verify + docs

**Files:**
- Create: `docs/qa/2026-12-15-chernobyl-serial-exemplar.md`
- Modify: `WORLD_ROADMAP.md`

- [ ] **Step 1:** `npm test` focused + full if feasible; `npx next build --webpack` if env ready
- [ ] **Step 2:** QA note + roadmap status (локально готово / в работе → after verify)
- [ ] **Step 3:** Push + update PR #106
