# «Евгений Онегин» — мир на lystoria.ru Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a full illustrated + educational Onegin world in Lystoria so lystoria.ru shows «Мир создан» path instead of guide-only.

**Architecture:** Follow Jane Eyre / Crime pattern: `eugene-onegin.ts` world + quiz + book workspace + registry + free beta + catalog materials. Media under `content/media/{portraits,places}/eugene-onegin/` and atmosphere header.

**Tech Stack:** Next.js, TypeScript, Vitest, existing CuratedBookWorkspace.

**Spec:** `docs/superpowers/specs/2026-12-08-onegin-classic-world-design.md`

## Global Constraints

- Site repo only (Lystoria); do not change echo-reading for this goal.
- Keep existing catalog cover; add `headerSrc`.
- 8 chapters; quiz unlocks at chapter 8.
- Free personal beta; Russian copy; no full model essays.
- Update WORLD_ROADMAP after local readiness.

---

### Task 1: Media + Work flags

- [x] Copy EO WebP into content/media
- [x] `works.ts`: hasWorld true, headerSrc
- [x] freePersonalBetaWorldIds
- [x] Commit

### Task 2: World data + quiz + book workspace

- [x] Create eugene-onegin.ts, eugene-onegin-quiz.ts
- [x] Register world; bookWorkspaces entry
- [x] Tests for unlocks/quiz
- [x] Commit

### Task 3: Catalog + roadmap + verify

- [x] Catalog materials string for onegin; readyWorldIds only after site verify (or leave partial until ready PR)
- [x] WORLD_ROADMAP: in progress / local ready
- [x] npm test + build
- [ ] PR to GitHub Lystoria

**Note:** Public «Мир создан» (`readyWorldIds`) after health check on site — second small PR if needed.
