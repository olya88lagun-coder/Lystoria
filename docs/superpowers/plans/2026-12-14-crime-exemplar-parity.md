# Crime Exemplar Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring Crime and Punishment to minimal exemplar parity: 5 missing portraits, education quiz in practice, 2–3 new places.

**Architecture:** Keep mixed understanding check; add ClassicEducation.quiz and surface it in WorkActivitiesQuiz for mixed editions; wire new WebP portraits/places into `crime-and-punishment.ts` and update the art manifest.

**Tech Stack:** TypeScript, Vitest, WebP media under `content/media/`, ClassicEducation types.

## Global Constraints

- Portrait size: 768×1024 WebP, painterly style matching existing cast.
- Place art: WebP vignettes; notes stay spoiler-safe and mark artistic reconstruction.
- Do not remove existing understandingCheck.

---

### Task 1: Generate and wire 5 portraits

**Files:**
- Create: `content/media/portraits/crime-and-punishment/{pulcheria,lizaveta,nastasya,nikolai,lebezyatnikov}.webp`
- Modify: `src/lib/worlds/crime-and-punishment.ts` (drop `false` on those characters)
- Modify: `docs/art/2026-12-05-crime-and-punishment-art-manifest.json` (append entries)

- [ ] Generate five portraits with references to raskolnikov/sonya
- [ ] Convert to 768×1024 WebP
- [ ] Enable portraits in world file
- [ ] Commit

### Task 2: Education quiz + show in mixed practice

**Files:**
- Modify: `src/lib/worlds/crime-education.ts` (`quiz` object)
- Modify: `src/components/curated-book-workspace.tsx` (`showQuiz` when `education.quiz` exists)
- Test: extend or add crime education / reading edition test

- [ ] Write failing assertion that crime education exposes quiz questions
- [ ] Implement quiz (~8 items) and UI showQuiz fix
- [ ] Run tests
- [ ] Commit

### Task 3: Add places (tavern, office, optional hard-labour yard)

**Files:**
- Create place WebPs under `content/media/places/crime-and-punishment/`
- Modify: `src/lib/worlds/crime-and-punishment.ts` places + timeline placeIds
- Update art manifest

- [ ] Generate place art
- [ ] Wire places with map coords and unlock chapters
- [ ] Tests / visual check
- [ ] Commit

### Task 4: Verify and ship

- [ ] `npm test` (relevant) + typecheck if used
- [ ] Browser check cast + practice quiz + atlas
- [ ] Update WORLD_ROADMAP note
- [ ] Push branch and open PR
