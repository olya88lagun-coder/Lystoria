# Series Workspace Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Introduce `SeriesShellConfig` + helpers and drive Chernobyl through a shared series shell so the next series is data-only.

**Architecture:** Registry `getSeriesShell(workId)`; progress/quiz helpers read the config; `SeriesWorkspace` consumes shell + world; Chernobyl becomes the reference registration.

**Tech Stack:** TypeScript, React, Vitest, existing World/bookmark model.

**Spec:** `docs/superpowers/specs/2026-12-15-series-workspace-template-design.md`

## Global Constraints

- Do not add named wishlist series to WORLD_ROADMAP.
- Chernobyl UX must not regress (cinema-spread About, E05 quiz, four tabs).
- Scope CSS skins as `series-{workId}` / keep `.chernobyl-series` class via shell.skinClass.

## Review Focus

- closedMini quiz at last episode only
- longRunning helper paths compile even without a second series
- Tab aliases still map (cast→world, quiz→discuss)
- Missing shell → no crash (work-workspace falls through)

## Tasks

### Task 1: Types, registry, helpers, tests

- Create `src/lib/series-shell.ts` (+ optional `series-shells/chernobyl.ts`)
- Tests in `src/lib/series-shell.test.ts`
- Chernobyl config mirrors current about/progress

### Task 2: Wire workspace to shell

- Generalize workspace to `SeriesWorkspace` reading `getSeriesShell`
- Keep `ChernobylSeriesWorkspace` as thin re-export or delete after route switch
- `chernobyl-workspace.ts` re-exports compatibility helpers

### Task 3: Docs + ship

- Mark design approved; checklist for next series
- Update WORLD_ROADMAP abstract template stage
- Tests, push, PR
