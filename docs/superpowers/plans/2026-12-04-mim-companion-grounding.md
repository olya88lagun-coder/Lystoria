# MiM companion grounding (ch 1–2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Master and Margarita chapters 1–2 companion/explain answers substantive locally and via Yandex, without spoiling past the bookmark.

**Architecture:** Enrich early `confusionNodes` like Little Prince `drawing-one`; put place notes and discussion questions into the system prompt; fix local topic matching so chip variants and «кто такой X» hit nodes before thin character cards; add gateway regressions; then verify live Yandex after publish.

**Tech Stack:** TypeScript, Vitest, existing `runAi` / `localAiReply` / world registry.

**Spec:** `docs/superpowers/specs/2026-12-04-mim-companion-grounding-design.md`

## Global Constraints

- Only unlocked world layer up to bookmark; no finale facts in ch 1–2 context.
- No new APIs, DB, guest `/api/ai`, atlas/dossier work.
- Russian product copy; keys stay in env/secrets only.

## Review Focus

- Chip with trailing words («…на этом этапе») must still hit `who-is-woland`.
- Berlioz confidence question must not fall into empty character-card stub.
- Ch 1 outbound prompt must omit finale markers (покой/приют/прощение as ending).
- Place `note` appears in Yandex system prompt when places are unlocked.
- Existing Chernobyl/Margarita local matching tests stay green.

---

### Task 1: Failing tests for local chip variants + gateway MiM grounding

**Files:**
- Modify: `src/lib/ai/local.test.ts`
- Modify: `src/lib/ai/gateway.test.ts`

**Interfaces:**
- Consumes: `localAiReply`, `runAi`
- Produces: failing assertions that force Tasks 2–3

- [ ] **Step 1: Write failing local tests**

`answers Woland chip with trailing words from the confusion node` — message `Кто такой Воланд на этом этапе?` → reply matches `/разн.*глаз|иностранн|профессор/i`, does not match `/нет подробного ответа/`.

`answers Berlioz confidence from chapter-one material` — with a node whose title/summary mentions Берлиоз (or via enriched who-is-woland covering Берлиоз) → reply not `/нет достаточно точного ответа|нет подробного ответа/`.

- [ ] **Step 2: Write failing gateway test**

`grounds Woland chapter-one facts in the outbound prompt` — Yandex env stubbed, fetch mock, `runAi` explain on `master-and-margarita` ch 1, message about Woland → `messages[0].content` contains distinctive fact phrases from the enriched node (pin exact substrings in the test after writing node copy in Task 2, or write test with planned phrases first then implement node to match); must not contain finale spoilers like `вечный приют` / `Воробьёв`; must include a `discussionQuestion` fragment when present; place note for Патриаршие when unlocked.

- [ ] **Step 3: Run tests — expect FAIL**

`npm test -- src/lib/ai/local.test.ts src/lib/ai/gateway.test.ts`

- [ ] **Step 4: Commit tests**

---

### Task 2: Enrich MiM ch 1–2 confusion content

**Files:**
- Modify: `src/lib/worlds/master-and-margarita.ts` (`who-is-woland`, `two-plots`, optional Berlioz coverage, ch 1–2 hints)

**Interfaces:**
- Produces: dense `summary` + `discussionQuestion` strings that Task 1 gateway assertions pin

- [ ] **Step 1: Rewrite `who-is-woland` and `two-plots`** (pattern: `little-prince` `drawing-one`)
- [ ] **Step 2: Cover Berlioz** inside woland node or a ch-1 node so the Berlioz chip has material
- [ ] **Step 3: Slightly strengthen ch 1–2 `hint`s if needed**
- [ ] **Step 4: Commit content**

---

### Task 3: Prompt plumbing + local matcher

**Files:**
- Modify: `src/lib/ai/gateway.ts` (`buildSystemPrompt`)
- Modify: `src/lib/ai/local.ts` (`matchTopic`, character branch order)

**Interfaces:**
- Consumes: `AiContext.places[].note`, `confusionNodes[].discussionQuestion`
- Produces: system prompt lines including notes/questions; local match on strong single proper-name token; `кто такой` tries nodes first

- [ ] **Step 1: Implement prompt + matcher changes**
- [ ] **Step 2: Run full AI tests — expect PASS**
- [ ] **Step 3: Commit**

---

### Task 4: Verify + QA note + publish check

**Files:**
- Create: `docs/qa/2026-12-04-mim-companion-grounding.md` (after live attempt)

- [ ] **Step 1:** `npm test` and `npx tsc --noEmit`
- [ ] **Step 2:** Push branch; update PR
- [ ] **Step 3:** Publish/live probe if feasible; record Yandex mode or exact `not_configured` cause in QA doc
- [ ] **Step 4:** Commit QA note when live result known
