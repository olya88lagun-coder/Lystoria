# Onegin Glossary Nav Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add search and alphabet filters plus a light expandable list to the «Слова» education shelf.

**Architecture:** Pure helpers in `glossary-nav.ts` drive filtering; `WorkEducationShelves` owns query/letter state and light styling. No content/schema changes.

**Tech Stack:** React client component, Vitest, existing ClassicEducation glossary type.

## Global Constraints

- Russian UI copy as in the design spec
- No theme groups, images, or era redesign in this plan
- Keep chapter gating untouched (filter only the already-unlocked glossary slice)

---

### Task 1: Filter helpers (TDD)

**Files:**
- Create: `src/lib/glossary-nav.ts`
- Create: `src/lib/glossary-nav.test.ts`

- [x] Write failing tests for query filter, letter filter, available letters, empty message case
- [x] Implement helpers
- [x] Commit

### Task 2: Shelves UI

**Files:**
- Modify: `src/components/work-education-shelves.tsx`

- [x] Wire search input, alphabet row, light list, empty state
- [x] Run unit tests / build smoke
- [x] Commit
