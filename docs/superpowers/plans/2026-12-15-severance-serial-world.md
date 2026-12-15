# «Разделение» S1+S2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Поднять `severance` с путеводителя до полного сериального мира на `SeriesShell` для сезонов 1 и 2, с quiz после финала каждого сезона.

**Architecture:** Расширить `World` / redact / `SeriesWorkspace` сезонных checks; зарегистрировать `SeriesShellConfig` (`longRunning`, `endOfSeason`); данные мира и About как у Чернобыля, без новой `*-series-workspace.tsx`.

**Tech Stack:** TypeScript, Next.js, Vitest, существующие `SeriesWorkspace` / `world-redact` / media paths.

**Spec:** `docs/superpowers/specs/2026-12-15-severance-serial-world-design.md`

## Global Constraints

- Нет новой `*-series-workspace.tsx` — только `getSeriesShell("severance")`.
- `progressProfile: "longRunning"`, seasons 1×9 и 2×10, `quizGate: "endOfSeason"`.
- Не добавлять в `freePersonalBetaWorldIds`.
- `readyWorldIds` — не в этом PR (только после publish).
- Production-прогресс не менять; без likeness актёров.
- Спойлеры строго по `unlockedAt` сезон+серия.

## Review Focus

- Закладка S01E09 открывает quiz S1, но не S2-вопросы и не S2-узлы.
- Закладка S02E05: quiz закрыт; S1-материалы и ранние S2 открыты, поздние S2 закрыты.
- Закладка S02E10 открывает quiz S2.
- About / lead без спойлеров финалов при нулевой закладке.
- Чернобыльский одиночный `understandingCheck` продолжает работать после расширения типов.

---

### Task 1: Season quizzes in types + redact + helpers

**Files:**
- Modify: `src/lib/types.ts` (`World`)
- Modify: `src/lib/world-redact.ts`
- Modify: `src/lib/series-shell.ts` (helpers)
- Test: `src/lib/series-shell.test.ts`, `src/lib/world-redact.test.ts`

**Interfaces:**
- Produces: `World.understandingChecks?: { season: number; unlockedAt: Bookmark; questions: UnderstandingQuestion[] }[]`
- Produces: `selectSeriesUnderstandingCheck(world, bookmark): { unlockedAt; questions } | undefined` — предпочитает matching season check; fallback на legacy `understandingCheck`
- Produces: redact includes unlocked seasonal check for bookmark’s season only (and legacy)

- [x] **Step 1:** Failing tests — `selectSeriesUnderstandingCheck` / redact: S01E09 → S1 questions; S02E05 → undefined quiz payload; S02E10 → S2; Chernobyl legacy still redacts at E05.
- [x] **Step 2:** Add optional `understandingChecks` on `World`; implement select + redact; keep `understandingCheck` for closedMini.
- [x] **Step 3:** Tests pass; commit `feat: support per-season understanding checks for series`.

### Task 2: SeriesWorkspace uses seasonal quiz

**Files:**
- Modify: `src/components/series-workspace.tsx`
- Test: extend `src/lib/series-shell.test.ts` or thin component test if one exists

**Interfaces:**
- Consumes: `selectSeriesUnderstandingCheck`, `canOpenSeriesQuiz`
- Produces: quiz UI shows selected season’s questions when `quizOpen`

- [x] **Step 1:** Failing assertion that workspace path resolves seasonal questions (unit on helper if UI hard to mount).
- [x] **Step 2:** Wire helper into quiz branch; copy already season-oriented via shell.
- [x] **Step 3:** Commit `feat: SeriesWorkspace serves seasonal quiz sets`.

### Task 3: Severance shell + About content

**Files:**
- Create: `src/lib/severance-content.ts`
- Modify: `src/lib/series-shell.ts` (register shell)
- Test: `src/lib/series-shell.test.ts`

**Interfaces:**
- Produces: `severanceAbout`, `severanceSources`
- Produces: shell `workId: "severance"`, axes office/outside/company, `skinClass: "severance-series"`, seasons [{1,9},{2,10}], copy for «сезон»

- [x] **Step 1:** Test `getSeriesShell("severance")` exists; quizGate endOfSeason; episode counts 9/10.
- [x] **Step 2:** Content + registration; About без финальных спойлеров.
- [x] **Step 3:** Commit `feat: register Severance SeriesShellConfig`.

### Task 4: World data S1+S2

**Files:**
- Create: `src/lib/worlds/severance.ts`
- Create: `src/lib/severance-quiz.ts` (S1 + S2 question arrays)
- Modify: `src/lib/worlds/registry.ts`
- Modify: `src/lib/works.ts` (`hasWorld: true`, synopsis)
- Modify: `src/lib/catalog.ts` (materials/blurb/coverage; not readyWorldIds)
- Test: `src/lib/worlds/severance.test.ts`

**Interfaces:**
- Produces: `severanceWorld` with episodeGuides ×19, characters (~8–12), places (~6–8), relations, timeline, ~10–14 confusionNodes, `understandingChecks` for season 1 and 2
- Produces: helpers `ep(season, episode)` bookmarks

- [x] **Step 1:** Failing tests — work hasWorld; guides length 19; unlock S01E01 vs S02E01; quiz arrays length 6 each; redact mid-S2.
- [x] **Step 2:** Implement world + quizzes + registry + catalog/works.
- [x] **Step 3:** Commit `feat: Severance closed world for seasons 1–2`.

### Task 5: Skin CSS + art stubs/manifest

**Files:**
- Modify: film/series CSS (wherever `.chernobyl-series` lives — extend sibling `.severance-series`)
- Create media under `content/media/` or existing public paths: atmosphere, silhouette, fog, portraits, places (or documented stubs matching paths in world)
- Create: `docs/art/2026-12-15-severance-art-manifest.json`
- Test: path assertions in `severance.test.ts` / cast-graph style checks if required by suite

- [x] **Step 1:** Fail if required image paths missing or CSS skin absent.
- [x] **Step 2:** Skin + art (generate/accept without actor likeness); manifest hashes.
- [x] **Step 3:** Commit `feat: Severance series skin and art pack`.

### Task 6: Roadmap, QA note, PR

**Files:**
- Modify: `WORLD_ROADMAP.md`
- Create: `docs/qa/2026-12-15-severance-serial-world.md`
- Open PR from `cursor/severance-serial-world-34a1`

- [x] **Step 1:** `npm test`, `npx tsc --noEmit`.
- [ ] **Step 2:** Local smoke `/work/severance` four tabs; progress S1/S2; quiz gates.
- [x] **Step 3:** Update roadmap «локально готово»; QA checklist; push + PR.

---

## Self-review notes

- Spec B (seasonal quizzes) → Tasks 1–2.
- Both seasons content → Task 4.
- Shell-only UI → Task 3.
- Art + catalog → Tasks 5–6.
- Chernobyl legacy regression covered in Task 1 Review Focus test.
