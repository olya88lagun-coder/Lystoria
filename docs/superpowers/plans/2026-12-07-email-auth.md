# Email OTP Auth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship email one-time-code login with Resend, session cookies, and permanent free/paid world split.

**Architecture:** Parallel identity channel beside Cursor: OTP tables in Postgres, HMAC session cookie, `resolveViewer` in api-guard. Guests keep free worlds; Prestige/Chernobyl require sign-in + grant/owner.

**Tech Stack:** Next.js App Router, Postgres/PGlite migrations, Node `crypto`, Resend HTTP API, existing AccessProvider UI.

## File map

| File | Role |
|---|---|
| `migrations/006_email_auth.sql` | codes + sessions |
| `src/lib/auth/email.ts` | normalize email |
| `src/lib/auth/otp.ts` | create/verify codes |
| `src/lib/auth/session.ts` | cookie create/read/revoke |
| `src/lib/auth/mail.ts` | Resend send + dev fallback |
| `src/lib/auth/viewer.ts` | resolveViewer |
| `src/app/api/auth/request-code/route.ts` | POST email |
| `src/app/api/auth/verify-code/route.ts` | POST email+code → cookie |
| `src/app/api/auth/logout/route.ts` | POST clear |
| `src/app/api/auth/me/route.ts` | GET session |
| `src/lib/api-guard.ts` | use resolveViewer |
| `src/lib/plans.ts` | permanent free list |
| `src/components/auth-modal.tsx` + shell | UI |
| tests + `docs/.../email-auth-setup.md` | Resend DNS notes |

## Tasks

### Task 1: Spec already written — migrations + free list

- [ ] Add `006_email_auth.sql`
- [ ] Restore permanent `freePersonalBetaWorldIds` (include arrival; exclude prestige/chernobyl)
- [ ] Update access/guest tests
- [ ] Commit

### Task 2: Auth library + API routes (TDD)

- [ ] Failing tests for normalize, otp verify, session cookie
- [ ] Implement otp/session/mail/viewer
- [ ] Routes request-code / verify-code / logout / me
- [ ] Wire api-guard
- [ ] Commit

### Task 3: UI

- [ ] Auth modal + header controls
- [ ] Refresh AccessProvider after login
- [ ] Commit

### Task 4: Verify + PR

- [ ] Full vitest + build
- [ ] Setup doc for Resend DNS + secrets
- [ ] Push PR
