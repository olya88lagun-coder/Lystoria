# «Настоящий детектив» anthology SeriesShell — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Добавить третий профиль SeriesShell `anthology` и полный закрытый мир `true-detective` для сезонов 1–2 (16 серий), с сезонным скином/осями/картой и плотными разборами после серии.

**Architecture:** Расширить контракт `SeriesShellConfig` / `SeriesSeasonSpec` и ветки `SeriesWorkspace`, которые сегодня завязаны только на `longRunning`; данные мира + About + art без новой `*-series-workspace.tsx`. UI-композиция как у «Разделения»; каст и визуал не сквозные.

**Tech Stack:** TypeScript, Next.js, Vitest, `SeriesWorkspace` / `series-shell` / `world-redact`, media under `content/media/`, CSS рядом с `.severance-series` / `.chernobyl-series`.

**Spec:** `docs/superpowers/specs/2026-12-16-true-detective-anthology-design.md`

## Global Constraints

- Нет новой `*-series-workspace.tsx` — только `getSeriesShell("true-detective")` → общий `SeriesWorkspace`.
- `progressProfile: "anthology"`, `quizGate: "endOfSeason"`, seasons 1×8 (2014) и 2×8 (2015).
- Не добавлять в `freePersonalBetaWorldIds`; не трогать `readyWorldIds` до publish.
- Production-прогресс пользователей не менять.
- Скин не копирует Lumon (`.severance-series`) и Чернобыль; арт — киношный фотореализм; likeness актёров допустим.
- Спойлеры только через `unlockedAt`; confusion unlock **после серии-источника**, не после «сезон просмотрен».
- S3/S4 не добавлять во вкладки UI.
- Имена других антологий не писать wishlist’ом в `WORLD_ROADMAP`.

## File map

| File | Responsibility |
|---|---|
| `src/lib/series-shell.ts` | Тип `anthology`; сезонные skin/axes/floorPlan; helpers; регистрация shell |
| `src/lib/true-detective-content.ts` | About (idea, makingOf, watchFor, season chapters, credits по сезону), sources |
| `src/lib/true-detective-quiz.ts` | `understandingChecks` S1 + S2 (по 6 вопросов) |
| `src/lib/worlds/true-detective.ts` | World: guides×16, cast/places/relations/timeline/confusion |
| `src/components/series-workspace.tsx` | `seasonScoped` + anthology; скин/оси/карта активного сезона; без carry-forward связей |
| `src/app/inception-film.css` (или соседний series CSS) | `.true-detective-series`, `.true-detective-s1`, `.true-detective-s2` |
| `src/lib/works.ts`, `catalog.ts`, `worlds/registry.ts` | Work + world registration; catalog blurb; не ready |
| `docs/art/2026-12-16-true-detective-art-manifest.json` | SHA/bytes paths |
| `docs/qa/2026-12-15-series-shell-checklist.md` | Строка эталона `anthology` |
| `docs/qa/2026-12-16-true-detective-anthology.md` | Локальная приёмка |
| `WORLD_ROADMAP.md` | Факт этапа |

## Review Focus

- Закладка S01E08 открывает quiz S1 и confusion этой серии; S2-каст/места/quiz закрыты.
- Путь «Сезон 2» не показывает героев/места S1 даже при полной закладке S2 (нет continuing `seasons: [1,2]`).
- Смена вкладки сезона меняет `skinClass` / `worldAxes` / `floorPlanSrc` на сезонные.
- Mid-S2 (S02E04): quiz payload отсутствует; confusion только до E04.
- Chernobyl `closedMini` и Severance `longRunning` (включая carry-forward связей) не регрессируют.

---

### Task 1: `anthology` profile + season visual contract (A)

**Files:**
- Modify: `src/lib/series-shell.ts`
- Modify: `src/lib/series-shell.test.ts`
- Modify: `docs/qa/2026-12-15-series-shell-checklist.md` (таблица профилей + reference)

**Interfaces:**
- Produces: `SeriesProgressProfile = "closedMini" | "longRunning" | "anthology"`
- Produces: optional on `SeriesSeasonSpec`: `skinClass?: string`, `worldAxes?: readonly SeriesWorldAxis[]`, `floorPlanSrc?: string`, `heroFallbackSrc?: string`
- Produces: `isMultiSeasonSeriesProfile(profile): boolean` — `true` for `longRunning` | `anthology`
- Produces: `resolveSeriesSeasonSpec(shell, season): SeriesSeasonSpec`
- Produces: `resolveSeriesSeasonSkinClass(shell, season): string` — season.skinClass ?? shell.skinClass
- Produces: `resolveSeriesSeasonWorldAxes(shell, season): readonly SeriesWorldAxis[]` — season.worldAxes ?? shell.worldAxes
- Produces: `resolveSeriesSeasonFloorPlanSrc(shell, season): string | undefined` — season.floorPlanSrc ?? shell.floorPlanSrc

- [ ] **Step 1: Write the failing tests**

In `series-shell.test.ts`:
- `isMultiSeasonSeriesProfile("anthology") === true`, `"closedMini" === false`
- Fixture shell `progressProfile: "anthology"` with two seasons, S1 `skinClass: "td-s1"`, S2 `skinClass: "td-s2"`, different `worldAxes` / `floorPlanSrc`
- Assert resolve helpers return S1 vs S2 values; missing season fields fall back to shell-level
- Existing Chernobyl/Severance tests still pass unchanged

- [ ] **Step 2: Run tests — expect FAIL**

Run: `npm test -- src/lib/series-shell.test.ts`  
Expected: FAIL — `anthology` / helpers not defined

- [ ] **Step 3: Implement types + helpers in `series-shell.ts`**

Do not register `true-detective` shell yet (Task 3).

- [ ] **Step 4: Run tests — expect PASS** for helper/profile tests; Severance/Chernobyl green

- [ ] **Step 5: Update checklist** — add `anthology` row to §1 profile table and Reference; note season-scoped skin/axes/map; acceptance: путь сезона N без чужого каста

- [ ] **Step 6: Commit**

```bash
git add src/lib/series-shell.ts src/lib/series-shell.test.ts docs/qa/2026-12-15-series-shell-checklist.md
git commit -m "feat(series-shell): add anthology profile and season visual helpers"
```

---

### Task 2: SeriesWorkspace season scope + live season skin (A/C/G)

**Files:**
- Modify: `src/components/series-workspace.tsx` (all `progressProfile === "longRunning"` branches that mean «multi-season UI»)
- Modify: `src/components/series-progress-editor.test.ts` (or thin shell/workspace unit coverage)
- Test: extend `src/lib/series-shell.test.ts` if workspace hard to mount — prefer behavioral helpers + progress label tests

**Interfaces:**
- Consumes: `isMultiSeasonSeriesProfile`, `resolveSeriesSeasonSkinClass`, `resolveSeriesSeasonWorldAxes`, `resolveSeriesSeasonFloorPlanSrc`, `isActiveInSeriesSeason`
- Produces: `seasonScoped = isMultiSeasonSeriesProfile(shell.progressProfile) && shell.seasons.length > 1`
- Produces: for `anthology`, relations filter = **only** `isSeriesSeasonBoundary(relation.unlockedAt, pathSeason)` (no carry-forward of earlier-season bonds)
- Produces: `<article className>` includes base `skinClass` **and** season skin class for `pathSeason` / `aboutSeason`
- Produces: `SeriesFloorMap` / axis labels / hero fallback read resolved season values

- [ ] **Step 1: Write the failing tests**

- Progress labels work for a registered anthology shell once Task 3 lands — for now: unit that documents relation policy: given anthology + relation unlocked in S1 + both ends only in S1 unlock season, S2 path excludes that relation (test can live in `true-detective.test.ts` later; here assert workspace uses `isMultiSeasonSeriesProfile` by extracting a tiny pure helper `seriesSeasonScoped(shell): boolean` and `seriesRelationsForSeason(shell, relations, characters, season)` in `series-shell.ts`)

Prefer putting pure helpers in `series-shell.ts`:

- `seriesSeasonScoped(shell): boolean`
- `filterSeriesRelationsForSeason(profile, relations, openCharacterIds, season)` — longRunning keeps carry-forward; anthology does not

Tests:
- longRunning + continuing cast: S2 includes carried relation when both ends active
- anthology: S1 relation never appears for season 2

- [ ] **Step 2: Run — expect FAIL**

- [ ] **Step 3: Implement helpers + wire `series-workspace.tsx`**

Replace every multi-season UI gate that currently checks only `"longRunning"` with `isMultiSeasonSeriesProfile` / `seriesSeasonScoped`. Keep Chernobyl single-season path unchanged.

- [ ] **Step 4: Tests PASS**

- [ ] **Step 5: Commit**

```bash
git add src/lib/series-shell.ts src/lib/series-shell.test.ts src/components/series-workspace.tsx src/components/series-progress-editor.test.ts
git commit -m "feat(series-shell): anthology season scope and live season skin wiring"
```

---

### Task 3: Shell + About content registration (A/F)

**Files:**
- Create: `src/lib/true-detective-content.ts`
- Modify: `src/lib/series-shell.ts` (`trueDetectiveShell` + `shells` map)
- Modify: `src/lib/series-shell.test.ts`

**Interfaces:**
- Produces: `trueDetectiveAbout`, `trueDetectiveSources`
- Produces: shell `workId: "true-detective"`, `progressProfile: "anthology"`, `quizGate: "endOfSeason"`
- Produces: seasons:
  - `{ season: 1, episodeCount: 8, title: "Сезон 1", year: 2014, skinClass: "true-detective-s1", worldAxes: [coast, case, time], floorPlanSrc: "/places/true-detective/s1-map.jpg" }`
  - `{ season: 2, episodeCount: 8, title: "Сезон 2", year: 2015, skinClass: "true-detective-s2", worldAxes: [city, corridor, land], floorPlanSrc: "/places/true-detective/s2-map.jpg" }`
- Produces: base `skinClass: "true-detective-series"`, `heroFallbackSrc` (S1 atmosphere default)
- Produces: `about.seasons` chapters (lead/still/images per season); credits **per chapter or aside filtered by active season** — cast S1 ≠ cast S2
- Produces: copy strings про «сезон» / границу по сериям HBO True Detective; makingOf = история создания

Axis labels (spec):  
S1 `coast` «Побережье», `case` «Дело», `time` «Время рассказа»  
S2 `city` «Город», `corridor` «Коридоры власти», `land` «Земля / сделка»

- [ ] **Step 1: Failing tests** — `getSeriesShell("true-detective")` profile/gate/counts/years; resolve S1 vs S2 skin/axes/map; `about.makingOf` defined; season chapters length 2; no finale spoilers in lead

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Content module + register shell**

- [ ] **Step 4: PASS**

- [ ] **Step 5: Commit** `feat: register True Detective anthology SeriesShell`

---

### Task 4: World data S1+S2 + quizzes + unlock (B/C/D)

**Files:**
- Create: `src/lib/worlds/true-detective.ts`
- Create: `src/lib/true-detective-quiz.ts`
- Create: `src/lib/worlds/true-detective.test.ts`
- Modify: `src/lib/worlds/registry.ts`
- Modify: `src/lib/works.ts` (new Work `true-detective`, `hasWorld: true`)
- Modify: `src/lib/catalog.ts` (publicDetails blurb/coverage/materials; **not** `readyWorldIds`)

**Interfaces:**
- Produces: `trueDetectiveWorld` with:
  - `episodeGuides` length **16** (S01E01…S01E08, S02E01…S02E08) — label + hint, no forward spoilers
  - characters: отдельные составы S1 и S2; **без** `seasons: [1,2]` (кроме явно согласованного исключения — в v1 не использовать)
  - places with season-local `map` pins; layer ids match season axes
  - relations / timeline gated by episode
  - `confusionNodes`: ориентир **10–14 на сезон** (~20–28 total), each `unlockedAt` on source episode; discussionQuestion present
  - `understandingChecks`: season 1 unlock S01E08; season 2 unlock S02E08; 4 observation + 2 reflection each; S1 questions need no S2 knowledge
- Produces: helper `ep(season, episode)` bookmarks
- Catalog coverage like: «Сезоны 1–2 · материалы до серии · тест после финала сезона»

- [ ] **Step 1: Failing tests**

In `true-detective.test.ts`:
- work `hasWorld`; shell anthology
- guides.length === 16
- unlock S01E01 vs S02E01: S2 newcomers absent at S1
- `isActiveInSeriesSeason` for a S1 lead on path season 2 === false (no continuing seasons array)
- confusion count ≥ 20; a late S1 node locked at early S1 bookmark; unlocked after its episode
- `selectSeriesUnderstandingCheck` / redact: S01E08 → S1 quiz; S02E04 → undefined; S02E08 → S2
- `canOpenSeriesQuiz` matches
- not in `freePersonalBetaWorldIds()`
- not in `readyWorldIds` set

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Implement world + quizzes + registry + works + catalog**

Editorial bar: makingOf already in content; confusion texts mark наблюдение / устройство рассказа / интерпретация where needed.

- [ ] **Step 4: PASS**

- [ ] **Step 5: Commit** `feat: True Detective closed world for seasons 1–2`

---

### Task 5: Art pack + dual season skins (E/H)

**Files:**
- Create media (paths must match world/shell): cover, atmospheres S1/S2, portraits, places, `/places/true-detective/s1-map.jpg`, `/places/true-detective/s2-map.jpg`
- Create: `docs/art/2026-12-16-true-detective-art-manifest.json`
- Modify: series CSS (same file as `.severance-series`) — `.true-detective-series`, `.true-detective-s1`, `.true-detective-s2` tokens (Primary/Secondary/Ghost/Disabled); **no** `#995426` global; **no** copy of `--sev-*` / Chernobyl ash palette
- Extend: `src/lib/worlds/true-detective.test.ts` — `existsSync` for every referenced image path

**Interfaces:**
- Produces: cinematic stills; portraits ~3:4; two distinct season palettes (S1 humid south / S2 California noir)
- Produces: floor plans as artistic maps, not IDE wireframes

- [ ] **Step 1: Failing path/CSS presence tests**

- [ ] **Step 2: Generate/place art + write manifest (sha256, bytes) + CSS skins**

- [ ] **Step 3: PASS path tests**

- [ ] **Step 4: Commit** `feat: True Detective season art and skins`

---

### Task 6: Checklist polish wiring + local QA (F/G/H/I prep)

**Files:**
- Verify About order already matches Severance (seasons under lead) — fix only if anthology chapters regress
- Create: `docs/qa/2026-12-16-true-detective-anthology.md` (desktop/mobile checklist from shell §8 + anthology acceptance)
- Modify: `WORLD_ROADMAP.md` — статус «локально готово» / ветка / без ready-метки

- [ ] **Step 1: Run full gate**

```bash
npm test
npx tsc --noEmit
```

Expected: PASS (or fix regressions in-shell only)

- [ ] **Step 2: Manual smoke** `/work/true-detective` — four tabs; switch S1↔S2 changes skin/cast/map; episode path hints; confusion after episode; quiz gates; Chernobyl + Severance spot-check

- [ ] **Step 3: QA note + roadmap update**

- [ ] **Step 4: Commit** `docs: True Detective anthology local acceptance`

- [ ] **Step 5: Push + PR** (catalog remains non-ready; publish + `readyWorldIds` = later task after site install)

---

## Self-review

| Spec item | Task |
|---|---|
| `anthology` profile | 1 |
| Season swap changes skin/axes/map | 1–2, 5 |
| No continuing cast on path | 2, 4 |
| About + makingOf + season chapters | 3 |
| episodeGuides ×16 | 4 |
| Dense confusion after episode | 4 |
| Quiz endOfSeason ×2 | 4 |
| Art photoreal + dual language | 5 |
| No new workspace; closed access; no ready yet | 3–4, 6 |
| Checklist A→I / anthology row | 1, 6 |
| Chernobyl/Severance non-regression | Review Focus tests in 1–2, 4 |

Proportion: tasks name signatures and assertions; bodies left to implementer. No S3/S4, no publish-ready in this plan.
