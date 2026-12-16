# Chernobyl SeriesShell Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native) or superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring Chernobyl’s shared SeriesShell page to Severance B+C composition (credits aside, compact path under lead, zone map, documentary skin, still framing, drop dead `episodeChips`) without copying Lumon or changing quiz/publish.

**Architecture:** Data and CSS only on the existing `SeriesShell` / `SeriesWorkspace` path. Compact path for `closedMini` is a one-branch render under lead when `about.seasons` is empty. Skin tokens live under `.chernobyl-series`. New art is one artistic zone board.

**Tech Stack:** TypeScript, Vitest, React SeriesWorkspace, `inception-film.css`, media under `content/media/places/chernobyl/`.

**Spec:** `docs/superpowers/specs/2026-12-16-chernobyl-series-shell-parity-design.md`

## Global Constraints

- Repo: `olya88lagun-coder/Lystoria`, branch `cursor/chernobyl-shell-parity-e552`.
- Keep `progressProfile: "closedMini"`, `quizGate: "endOfSeries"`, single season of 5 episodes.
- Do not add `about.seasons`, season tabs, `seasons: [1,2]` on cast/places, or a new workspace file.
- Do not touch `readyWorldIds` / publish.
- Skin palette: ash / concrete / sodium amber (`#a56539` family). No `--sev-*`, no `#2a524a`, no `#c4a574`, no global `#995426` override outside `.chernobyl-series`.
- Unlock / redact / episode hints unchanged.

## Review Focus

- Severance About still nests compact path inside season chapters after this change.
- Chernobyl atmosphere strip still renders (gated on empty `about.seasons`).
- Aside still shows one primary CTA when credits are present.
- Floor-plan file exists at the path shell advertises.
- Chernobyl quiz gate remains end-of-series after shell edits.

---

### Task 1: Credits + episodeChips cleanup + floorPlanSrc contract

**Files:**
- Modify: `src/lib/chernobyl-content.ts`
- Modify: `src/lib/series-shell.ts` (`chernobylShell.about`, optional type field)
- Modify: `src/lib/series-shell.test.ts`
- Modify: `src/components/chernobyl-exemplar.test.tsx`
- Modify: `src/app/inception-film.css` (delete `.chernobyl-episodes` / `.severance-series .chernobyl-episodes` only)

**Interfaces:**
- Produces: `chernobylAbout.credits: SeriesCredits` with `years: "2019"`, `creator: "Крейг Мейзин"`, five cast rows (Harris/Legasov, Skarsgård/Shcherbina, Watson/Khomyuk, Ritter/Dyatlov, Buckley/Lyudmilla).
- Produces: `chernobylShell.about.credits` wired; `episodeChips` removed; `floorPlanSrc: "/places/chernobyl/floor-plan.jpg"`.
- Produces: no `episodes` on `chernobylAbout`; no `episodeChips` on `SeriesAboutModule` if unused.

- [ ] **Step 1: Write the failing tests**

In `series-shell.test.ts` Chernobyl describe / Severance registry test:
- `expect(shell.about.credits?.years).toBe("2019")`
- `expect(shell.about.credits?.creator).toMatch(/Мейзин/)`
- `expect(shell.about.credits?.cast).toHaveLength(5)`
- `expect(shell.about.credits?.cast[0]).toEqual({ actor: "Джаред Харрис", role: "Валерий Легасов" })`
- `expect(shell.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")`
- Replace `expect(…floorPlanSrc).toBeUndefined()` with the path assertion above (or drop it).
- `expect(shell.about.episodeChips).toBeUndefined()`
- Keep existing `quizGate` / `seasons` assertions.

In `chernobyl-exemplar.test.tsx`:
- Remove `expect(chernobylAbout.episodes).toContain("S01E01")`
- Add credits expectations matching the shell.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- src/lib/series-shell.test.ts src/components/chernobyl-exemplar.test.tsx`
Expected: FAIL on credits / floorPlanSrc / episodes.

- [ ] **Step 3: Implement content + shell wiring**

Exact credits rows from the spec. Wire `floorPlanSrc`. Drop `episodeChips` and `episodes`. Remove type field if unused. Delete dead `.chernobyl-episodes` CSS.

- [ ] **Step 4: Run tests — expect PASS for Task 1 assertions** (floor-plan file may still fail later tasks’ existsSync)

- [ ] **Step 5: Commit**

```bash
git add src/lib/chernobyl-content.ts src/lib/series-shell.ts src/lib/series-shell.test.ts src/components/chernobyl-exemplar.test.tsx src/app/inception-film.css
git commit -m "feat(chernobyl): credits, floorPlanSrc contract, drop episodeChips"
```

---

### Task 2: Compact episode path under About lead

**Files:**
- Modify: `src/components/series-workspace.tsx` (About lead block ~598–657)
- Create: `src/components/chernobyl-series-shell-parity.test.ts` (data-level; mirror `series-episode-path.test.ts`)

**Interfaces:**
- Consumes: `SeriesEpisodePath` with `variant="compact"`, `hideSeasonNav`, `selectedSeason` = shell season 1.
- Produces: Chernobyl About shows compact path when `!about.seasons?.length`; Severance path remains inside season chapters.

- [ ] **Step 1: Write the failing test**

```ts
it("keeps Chernobyl closedMini path data without about.seasons chapters", () => {
  const shell = getSeriesShell("chernobyl")!
  expect(shell.about.seasons).toBeUndefined()
  expect(shell.seasons).toEqual([{ season: 1, episodeCount: 5, title: "Мини-сериал" }])
  expect(shell.about.atmosphere).toHaveLength(3)
})
```

Add a small pure helper or assert the render condition by extracting nothing if avoidable — prefer a focused React render test only if the repo already mounts SeriesWorkspace in tests. If no mount pattern exists, document the JSX change and cover with the data test + manual visual check later.

Prefer: extend an existing component test style. Search shows no SeriesWorkspace mount — keep data contract test + implement JSX carefully.

- [ ] **Step 2: Run test — FAIL only if atmosphere/seasons wrong; otherwise proceed to implement gate**

- [ ] **Step 3: In `series-workspace.tsx`, after `{about.lead}` and before `{about.seasons && …}`, add:**

When `!about.seasons?.length`:
- `<h4 className="series-episode-path-heading">Серии</h4>`
- `<SeriesEpisodePath … variant="compact" hideSeasonNav selectedSeason={shell.seasons[0].season} … />`

Do not wrap Chernobyl in `about.seasons`. Leave Severance season chapter block unchanged. Atmosphere strip condition stays `(!about.seasons || about.seasons.length === 0)`.

- [ ] **Step 4: Run `npm test -- src/components/chernobyl-series-shell-parity.test.ts src/lib/series-shell.test.ts`** — PASS

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(chernobyl): compact episode path under About lead"
```

---

### Task 3: Zone floor-plan art + file test

**Files:**
- Create: `content/media/places/chernobyl/floor-plan.jpg` (~1600×900)
- Create/Update: `docs/art/2026-12-16-chernobyl-floor-plan-manifest.json` (path, bytes, sha256)
- Modify: `src/components/series-floor-map.test.ts` (or parity test) to `existsSync` Chernobyl board

**Interfaces:**
- Consumes: existing place `map` coords from `chernobyl.ts` (do not move unless labels collide).
- Produces: board at `/places/chernobyl/floor-plan.jpg`.

- [ ] **Step 1: Failing test**

```ts
expect(existsSync("content/media/places/chernobyl/floor-plan.jpg")).toBe(true)
expect(getSeriesShell("chernobyl")!.floorPlanSrc).toBe("/places/chernobyl/floor-plan.jpg")
```

- [ ] **Step 2: Run — FAIL missing file**

- [ ] **Step 3: Generate artistic documentary zone plan** (concrete, ash, sodium glow at plant left/center, Pripyat right, power/offices lower-left). Not IDE wireframe, not Lumon office. Place visual zones so existing pin percentages land in sensible regions. Write manifest with sha256/bytes.

- [ ] **Step 4: Run floor-map / parity tests — PASS**

- [ ] **Step 5: Commit**

```bash
git commit -m "feat(chernobyl): artistic zone floor plan for SeriesFloorMap"
```

---

### Task 4: `.chernobyl-series` B+C skin + still framing

**Files:**
- Modify: `src/app/inception-film.css`
  - Add token block on `.chernobyl-series` (`--ch-ink`, `--ch-deep`, `--ch-primary`, `--ch-primary-hover`, `--ch-cream`, `--ch-amber`, `--ch-muted`, `--ch-line`)
  - Mirror Severance B+C selector set with Chernobyl tokens (buttons, hero actions, progress gate, aside/credits, path, floor-map toolbar, discuss modes, AI send, diary save, quiz, notes, mobile subnav)
  - Add `.chernobyl-series .chernobyl-still img { object-position: center 38%; }`
  - Keep existing cinema-spread About rules; do not recolor idea amber to Lumon green

- [ ] **Step 1: Grep-based regression check (no `--sev` values under `.chernobyl-series`)**

Add a tiny CSS contract test or document manual grep in commit message. Prefer a node test reading the CSS file:

```ts
const css = readFileSync("src/app/inception-film.css", "utf8")
const block = css.slice(css.indexOf(".chernobyl-series {"), css.indexOf("/* Severance"))
expect(block).toMatch(/--ch-primary/)
expect(block).not.toMatch(/#2a524a|#c4a574|--sev-/)
expect(css).toMatch(/\.chernobyl-series \.chernobyl-still img \{[^}]*object-position:\s*center 38%/)
```

- [ ] **Step 2: Run — FAIL until skin exists**

- [ ] **Step 3: Implement CSS**

- [ ] **Step 4: Run CSS contract + shell tests — PASS**

- [ ] **Step 5: Commit**

```bash
git commit -m "style(chernobyl): B+C series skin and still framing"
```

---

### Task 5: ROADMAP note + verification

**Files:**
- Modify: `WORLD_ROADMAP.md` — one factual line that Chernobyl SeriesShell B+C parity is in branch/PR (not a readiness bump).

- [ ] **Step 1: Run focused suite**

```bash
npm test -- src/lib/series-shell.test.ts src/components/chernobyl-exemplar.test.tsx src/components/series-floor-map.test.ts src/components/chernobyl-series-shell-parity.test.ts
```

Expected: all PASS.

- [ ] **Step 2: Update ROADMAP**

- [ ] **Step 3: Commit, push, update PR #126 body**

```bash
git commit -m "docs: note Chernobyl SeriesShell B+C parity in ROADMAP"
git push -u origin cursor/chernobyl-shell-parity-e552
```
