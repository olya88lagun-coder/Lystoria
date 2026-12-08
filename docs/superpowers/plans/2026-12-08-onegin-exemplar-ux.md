# Onegin Exemplar UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring `/work/eugene-onegin` to exemplar UI/UX: polished chrome, usable glossary, filled sticky aside, then motive/era depth — without breaking the illustrated-book voice.

**Architecture:** Keep `CuratedBookWorkspace` as the shell. Extend `ClassicEducation` / `glossary-nav` for themes and paging. Onegin-only content stays in `eugene-onegin-education.ts`. Shared polish (progress hint, CTA weight, breadcrumbs, atlas chevron) lives in `master-book.css` + workspace/atlas components with regression checks on other curated books.

**Tech Stack:** Next.js App Router, React client components, Vitest, existing `ClassicEducation` gates, `master-book.css`.

**Spec:** `docs/superpowers/specs/2026-12-08-onegin-exemplar-ux-design.md`

## Global Constraints

- Russian UI copy; no spoiler leakage beyond bookmark gates
- Keep glossary search **and** alphabet (PR #53); add themes + «Показать ещё»
- No museum / cinema / stanza-game / related-works rail in this plan
- Do not regenerate Onegin art; reuse existing WebP via `placeId` when wiring era thumbs
- After each phase: `npx vitest run` green; commit; optional PR per phase or one stacked PR

---

## Phase 0 — Quick polish (shared chrome)

### Task 0.1: Progress hint only when unread

**Files:**
- Modify: `src/components/curated-book-workspace.tsx`
- Test: `src/lib/eugene-onegin.test.ts` (or new `src/components/curated-book-progress.test.tsx` if component tests exist; otherwise assert via extracted helper)

**Interfaces:**
- Produces: `progressHintForState({ chapter, storeReady, isAlgernon }): string | null`

- [ ] **Step 1: Extract helper + failing test**

```ts
// src/lib/master-progress-copy.ts
export function progressHintForState(opts: {
  chapter: number
  storeReady: boolean
  unit: "chapter" | "report"
}): string | null {
  if (!opts.storeReady) return null
  if (opts.chapter > 0) return null
  return opts.unit === "report"
    ? "Укажите последний полностью прочитанный отчёт. Материалы открываются до его конца."
    : "Укажите последнюю полностью прочитанную главу. Материалы открываются до её конца."
}
```

```ts
// src/lib/master-progress-copy.test.ts
it("hides hint when a chapter is already set", () => {
  expect(progressHintForState({ chapter: 8, storeReady: true, unit: "chapter" })).toBeNull()
})
it("shows hint when unread", () => {
  expect(progressHintForState({ chapter: 0, storeReady: true, unit: "chapter" })).toMatch(/Укажите/)
})
```

- [ ] **Step 2: Run RED** — `npx vitest run src/lib/master-progress-copy.test.ts`
- [ ] **Step 3: Implement helper; wire in curated-book-workspace** — render `<p>` only when hint non-null
- [ ] **Step 4: GREEN + commit** `fix(progress): hide chapter hint after bookmark set`

### Task 0.2: Breadcrumbs vs cover + CTA weight + type scale

**Files:**
- Modify: `src/app/master-book.css`
- Modify: `src/components/curated-book-workspace.tsx` (world CTA: `master-text-button` → `master-secondary`)

- [ ] **Step 1: CSS**
  - Add padding-top / z-index so `.master-breadcrumb` clears `.master-cover`
  - Raise `.master-themes dd`, atlas meta, aside body copy to `font-size: .8125rem` minimum; color `#4a3b28` / `#3d3226` on paper
- [ ] **Step 2: Aside secondary CTA** — «Посмотреть героев и связи» uses `className="master-secondary"` (full-width block via existing aside rules)
- [ ] **Step 3: Visual check 1440 + 390** (browser or screenshots)
- [ ] **Step 4: Commit** `style(master-book): breadcrumb clearance, type, secondary CTA`

### Task 0.3: Atlas «Рассмотреть место» chevron

**Files:**
- Modify: `src/components/illustrated-place-card.tsx` and/or `src/components/work-atlas.tsx`
- Grep for `ArrowUpRight` / «Рассмотреть»

- [ ] **Step 1: Replace external-arrow icon with ChevronDown (or remove icon)**; ensure whole card remains the hit target
- [ ] **Step 2: Smoke on Onegin atlas + one other book atlas
- [ ] **Step 3: Commit** `fix(atlas): stop implying external navigation on place expand`

**Phase 0 exit:** progress quiet when set; no ↗ lie; hero/chrome readable; CTA balanced.

---

## Phase 1 — Glossary as tool (themes + paging + quotes)

### Task 1.1: Schema — theme, quote, readerPrompt

**Files:**
- Modify: `src/lib/classic-education.ts`
- Modify: `src/lib/classic-education.test.ts`
- Modify: `src/lib/worlds/eugene-onegin-education.ts`

**Interfaces:**
```ts
export type GlossaryThemeId =
  | "society"
  | "byt"
  | "poetics"
  | "duel"

export type GlossaryEntry = EducationGate & {
  id: string
  term: string
  meaning: string
  theme: GlossaryThemeId
  context?: string
  whyItMatters?: string
  quote?: string
  readerPrompt?: string
}
```

Theme labels (UI):
- `society` → «Свет и люди»
- `byt` → «Быт»
- `poetics` → «Поэтика»
- `duel` → «Дуэль и честь»

- [ ] **Step 1: Failing type/runtime tests** that every Onegin glossary entry has `theme`
- [ ] **Step 2: Add fields; assign themes to all ~48 terms; add `quote` to ≥15 key terms; `readerPrompt` to ≥5**
- [ ] **Step 3: Commit** `feat(onegin): glossary themes and text bridges`

### Task 1.2: Nav helpers — theme filter + paging

**Files:**
- Modify: `src/lib/glossary-nav.ts`
- Modify: `src/lib/glossary-nav.test.ts`

**Interfaces:**
```ts
export function filterGlossaryEntries(
  entries: GlossaryEntry[],
  options: { query?: string; letter?: string | null; theme?: GlossaryThemeId | null }
): GlossaryEntry[]

export function paginateGlossary(
  entries: GlossaryEntry[],
  visibleCount: number
): { visible: GlossaryEntry[]; remaining: number }

export const GLOSSARY_PAGE_SIZE = 12
```

- [ ] **Step 1: RED tests** for theme AND with query/letter; paging remaining
- [ ] **Step 2: Implement**
- [ ] **Step 3: Commit** `feat(glossary-nav): theme filter and page size`

### Task 1.3: Shelves UI — theme chips, show more, quote/prompt

**Files:**
- Modify: `src/components/work-education-shelves.tsx`

- [ ] **Step 1: State** `theme: GlossaryThemeId | null`, `visibleCount` reset on query/letter/theme change
- [ ] **Step 2: Theme chip row** under alphabet; «Все» clears theme
- [ ] **Step 3: List** uses `paginateGlossary`; button «Показать ещё» adds `GLOSSARY_PAGE_SIZE`
- [ ] **Step 4: Expanded card** shows chapter label, quote, readerPrompt when present
- [ ] **Step 5: Commit** `feat(onegin): glossary themes UI and progressive disclosure`

**Phase 1 exit:** dictionary feels like a tool; scroll fatigue cut; search+alphabet retained.

---

## Phase 2 — About aside: sticky companion column

### Task 2.1: Sticky aside content model

**Files:**
- Modify: `src/components/curated-book-workspace.tsx`
- Modify: `src/app/master-book.css`
- Optional create: `src/components/master-about-aside.tsx` (if workspace file is too dense)

Aside blocks (Onegin first; other curated books get sticky + CTA parity where safe):

1. Status line: `Сейчас открыто: главы 1–${chapter}` or invite to set bookmark
2. Primary + secondary CTAs (from Phase 0)
3. Nav list with in-page anchors: `#about-intro`, `#about-words`, `#about-era`
4. Author card: larger image (96×120), short blurb, link

- [ ] **Step 1: Add anchor ids** on intro / education block / era section
- [ ] **Step 2: CSS** `.master-aside { position: sticky; top: 1rem; align-self: start; }` inside overview grid; mobile: stack after intro
- [ ] **Step 3: Author card layout** in CSS (flex row, gap, no tiny 40px feel)
- [ ] **Step 4: Manual desktop check — aside tracks scroll through dictionary
- [ ] **Step 5: Commit** `feat(onegin): sticky about aside with toc and author card`

**Phase 2 exit:** no empty right rail; fox + TOC + open-chapters always at hand on desktop.

---

## Phase 3 — Era cards + motive cards (content UX)

### Task 3.1: Era guide as visual cards

**Files:**
- Modify: `src/components/curated-book-workspace.tsx` (or `work-era-guide.tsx`)
- Modify: `src/app/master-book.css`
- Data: `eraGuide[].placeId` already exists — resolve `mediaUrl` from world places when present

- [ ] **Step 1: Replace `<dl>` era block** with card grid: title, body, optional thumb from linked place art
- [ ] **Step 2: Fallback** when no `placeId` — text-only card with same border language as light glossary
- [ ] **Step 3: Commit** `feat(onegin): era guide cards with optional place thumbs`

### Task 3.2: Motive cards for 4 scenes

**Files:**
- Create: `src/lib/classic-motives.ts` types
- Modify: `eugene-onegin-education.ts` — 4 scenes (отказ, письмо, дуэль, финал), 3–5 motives each
- Create: `src/components/work-motive-cards.tsx`
- Wire into **Обсудить** (after prepared readings) or **Смыслы** shelf — prefer Discuss so spoiler gate stays with chapter unlock

**Behavior:** reader picks one motive; optional «Сохранить мысль» → `addNote`; no correct/incorrect scoring.

- [x] **Step 1: TDD** unlock filter by chapter
- [x] **Step 2: UI**
- [x] **Step 3: Commit** `feat(onegin): motive cards for key scenes` (в составе depth PR)

**Phase 3 exit:** epoch matches visual language; motives deliver the pedagogical win from audit 1.

---

## Phase 4 — Deep links + light structure (optional same release)

### Task 4.1: URL anchors for subnav

**Files:**
- Modify: `curated-book-workspace.tsx` `updateUrl` / initial state

Ensure shareable:
- `?tab=about`
- `?tab=cast` / `?tab=atlas`
- `?tab=companion` / `?tab=confusion`
- Hash `#about-words` scrolls after load when tab=about

- [x] Commit `feat(master-book): reliable tab deep links and about hashes` (в составе depth PR)

### Task 4.2: Creation timeline + route sketch (if time)

- Compact 1823–1831 timeline under «Смыслы» / creationStory
- Simple SVG or button strip for route Петербург→деревня→Москва→Петербург linking atlas pins

- [x] Commit: timeline + hero route strip wired to atlas

---

## Verification matrix (every phase)

| Check | Command / action |
|---|---|
| Unit | `npx vitest run` |
| Types | `npx tsc --noEmit` |
| Onegin page | `/work/eugene-onegin` desktop 1440 + mobile 390 |
| Regressions | Open Crime and Punishment about tab; spot-check progress hint + aside CTA |
| Deploy | `/api/health` SHA after merge |

## Out of plan (backlog)

- Museum of things, cinema/opera cards, stanza assemble game, related-works rail, alphabet removal.

## Suggested ship slices

1. **PR A** = Phase 0  
2. **PR B** = Phase 1  
3. **PR C** = Phase 2  
4. **PR D** = Phase 3 (+ 4.1 if small)

Do not squash all phases into one PR unless the user asks for a single drop.
