# Severance Exemplar Visual B Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (or subagent-driven-development) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Severance the premium visual exemplar for series: Lumon button language, hero entry CTA, progress gate ritual, shorter About aside, readable floor map — all under `.severance-series`.

**Architecture:** Skin-scoped CSS overrides on shared SeriesShell UI; small copy/layout edits in `series-workspace.tsx` and `series-floor-map.tsx`; fix pin coordinates / board CSS if overlaps remain. Do not change global `.master-primary` for books/Chernobyl.

**Tech Stack:** Next.js, React, `inception-film.css`, `master-book.css`, Vitest, SeriesShell.

**Spec:** `docs/superpowers/specs/2026-12-15-severance-exemplar-visual-b-design.md`

## Global Constraints

- Scope only `.severance-series` (and SeriesShell surfaces used by Severance); Chernobyl/books untouched.
- Keep progress editor from #120 working (season tabs + status cards).
- No Discuss/diary full pass; no app chrome redesign; no «Мир создан» publish.
- No spoilers in gate or locked episode UI.
- Prefer CSS + composition; edit `place.map` / floor-plan only if needed for pin collisions.

## Review Focus

- Chernobyl still uses terracotta primary after Severance overrides.
- Disabled/send buttons must not look “broken gold on green”.
- Hero CTA must not fight progress-bar «Изменить просмотр».
- Floor map labels must not cover adjacent pins at 1280 and ~390 widths.
- Locked About episodes: one status pattern, not nine identical lines.

## File map

| File | Role |
|---|---|
| `src/app/inception-film.css` | `.severance-series` button tokens, hero CTA, gate, aside, floor-map polish |
| `src/components/series-workspace.tsx` | Hero CTA group; gate markup; aside trim; locked episodes |
| `src/components/series-floor-map.tsx` | Lead copy; pin/label structure if CSS insufficient |
| Severance place `map` coords / `floor-plan` | Only if overlaps persist |
| `src/components/series-floor-map.test.ts` (or existing) | Pin/filter regression |
| `WORLD_ROADMAP.md` | Note exemplar B in progress / done |

---

### Task 1: Button language under `.severance-series`

**Files:**
- Modify: `src/app/inception-film.css`
- Test: visual smoke + ensure Chernobyl page still has terracotta primary (manual/CSS selector check)

- [ ] Add CSS variables on `.severance-series` for primary/secondary/ghost/disabled.
- [ ] Override `.severance-series .master-primary`, `.master-secondary`, `.master-text-button`, disabled states (incl. chat send if shared classes).
- [ ] Keep progress editor cards gold-border language consistent with secondary.
- [ ] Commit: `style(severance): Lumon primary/secondary button language`

### Task 2: Hero entry CTA

**Files:**
- Modify: `src/components/series-workspace.tsx` (hero block ~312–335)
- Modify: `src/app/inception-film.css`

- [ ] In hero text column after lead, add CTA group: primary `Указать просмотр` / `Изменить просмотр` calling `editProgress()`; optional secondary text control scrolling to About tab only if it does not clutter.
- [ ] Style `.severance-series .series-hero-actions` with spacing; do not put badges on hero image.
- [ ] Smoke: first viewport shows clear primary.
- [ ] Commit: `feat(severance): hero CTA to open viewing editor`

### Task 3: Progress gate ritual

**Files:**
- Modify: `src/components/series-workspace.tsx` (`boundary` when `!hasProgress` ~274–285)
- Modify: `src/app/inception-film.css`

- [ ] Restyle `film-boundary` under severance: denser, less empty cream void; eyebrow + title + one sentence + primary.
- [ ] Optionally add class `series-progress-gate` for skin styling without affecting Chernobyl boundary.
- [ ] Commit: `feat(severance): progress gate as access ritual`

### Task 4: About aside + locked episodes

**Files:**
- Modify: `src/components/series-workspace.tsx` (aside ~670–713; episode list in About)
- Modify: `src/app/inception-film.css`

- [ ] Cap cast list in aside to ~5 roles (slice) with no “full cast dump”; keep years/creator.
- [ ] One primary + one ghost; reduce sticky overflow (CSS max-height / tighter gaps).
- [ ] Locked episodes: replace per-row identical “Откроется…” spam with compact locked summary or single shared note + titles only.
- [ ] Align season pills with progress card language via CSS.
- [ ] Commit: `feat(severance): tighten About aside and locked episode list`

### Task 5: Floor map readability

**Files:**
- Modify: `src/app/inception-film.css` (`.series-floor-map*` ~851+)
- Modify: `src/components/series-floor-map.tsx` as needed
- Modify: place map coords in severance world data if collisions remain
- Test: existing floor-map tests + visual

- [ ] Fix pin label positioning (prefer below/side, collision-safe); selected state stronger.
- [ ] Toolbar/segment uses severance button tokens.
- [ ] Shorten default lead copy.
- [ ] If overlaps remain, nudge `place.map` x/y for Severance places.
- [ ] Commit: `fix(severance): readable floor map pins and legend`

### Task 6: Verify + roadmap + PR

**Files:**
- Modify: `WORLD_ROADMAP.md`
- Artifacts under `/opt/cursor/artifacts/`

- [ ] `npm test` + typecheck.
- [ ] Browser: hero, gate, about, map desktop+mobile screenshots.
- [ ] Update ROADMAP line for exemplar B.
- [ ] Push branch `cursor/severance-exemplar-visual-b-34a1`, open/update PR.
