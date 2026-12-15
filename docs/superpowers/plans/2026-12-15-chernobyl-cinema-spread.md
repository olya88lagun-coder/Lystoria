# Chernobyl Cinema Spread Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Chernobyl About a cinema-spread editorial layout (variant A) inside the existing green-paper film shell.

**Architecture:** Extend `chernobyl-content` with structured making-of facts + image refs; restyle About markup in `ChernobylSeriesWorkspace`; scope CSS under `.chernobyl-series`.

**Tech Stack:** React, Vitest, existing `mediaUrl` + master/film CSS.

**Spec:** `docs/superpowers/specs/2026-12-15-chernobyl-cinema-spread-design.md`

## Global Constraints

- Keep Prestige/Inception CSS unbroken; scope Chernobyl-only rules.
- About stays spoiler-safe (no trial/finale art).
- No new binary assets; reuse existing place JPGs.

## Review Focus

- Mobile stacking of still / facts / strip
- Reduced motion
- Exemplar tests for content structure

## Tasks

### Task 1: Content structure + failing tests

- [ ] Extend `chernobylAbout` with `still`, `makingOf.facts[]`, `atmosphere[]`, `episodes[]`; keep legacy `makingOf.body` for sources prose or fold into facts.
- [ ] Update `chernobyl-exemplar.test.tsx` to assert facts ≥3 and still path.
- [ ] Run focused test (expect fail until markup wired if needed).

### Task 2: About markup + CSS

- [ ] Rebuild About section: still → overview (quote, facts, watch, eps) + aside → atmosphere strip.
- [ ] Add `.chernobyl-series` styles (still, quote, facts, watch numbers, strip, motion).
- [ ] Import CSS if separate file; else append to `inception-film.css`.

### Task 3: Verify and ship

- [ ] `npx tsc --noEmit` + focused/full tests.
- [ ] Commit, push, update PR #106.
