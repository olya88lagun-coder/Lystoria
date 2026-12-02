# Listoria interaction fixes — 2026-12-02

## Changes

- Desktop room artwork now aligns to its top edge, leaving space above the fox's ears. Added slow lamplight and dust animation, disabled with reduced-motion preferences.
- Replaced overlapping character-graph edges with a horizontally scrollable portrait selector and full relationship cards for the selected person. Cards show source, target and untruncated relation text; clicking a card changes the focused character. Removed the duplicate sidebar relation list. Existing server-side access and bookmark filtering remain unchanged.
- Journeys map supports mouse and touch dragging, cursor-anchored wheel zoom, keyboard arrows, zoom/reset controls and a native modal dialog covering the viewport. Escape closes the dialog and focus returns to its opener. Camera frame follows viewport proportions rather than stretching geography; camera center survives dialog and viewport changes.
- Removed broad single-name/city matches from the local response stub. Ranked matching requires multiple question tokens or a narrow explicit alias. Unknown topics receive an honest limitation message. Added prepared Margarita interpretations and a fuller variety-scene explanation, gated by the original chapter boundaries.
- Removed generic three-step filler from local explanations. Improved the live-provider system prompt to answer the actual question first. Response metadata and UI distinguish missing provider configuration from provider failure.

## Verification

- Reproduced four screenshot failures with regression tests before fixing them.
- Tested chapter-boundary withholding, unrelated city mentions, new questions after previous topics, provider outage fallback, camera cursor anchoring, pan limits and portrait/ultrawide frame proportions.
- `npm test`: 33 files, 132 tests pass.
- `npx tsc --noEmit`: pass.
- `npx next build`: pass (compilation, TypeScript and 16 static pages).
- Local browser checks: all 11 M&M characters unlocked, Woland's full relationship cards at desktop and 390px, Margarita response, variety-scene explanation, fullscreen open/close and Escape, wheel zoom, drag movement, portrait map proportions, room at 1904px. Original QA bookmark restored from chapter32 to chapter1 afterward.
- Independent review found a P2: a new question beginning with “А” could inherit the previous topic. Added a red/green regression and restricted context carryover to explicit referential follow-ups without new subject words.

## Limits

The hosted application is not deployed by these changes. The local preview has no configured Yandex provider; real model response quality was not tested. Freely discussing arbitrary questions still requires server-side YANDEX_API_KEY and YANDEX_FOLDER_ID. Local prepared answers deliberately do not impersonate a generative conversation. Earlier saved chat messages are preserved.

## Provider diagnostics follow-up

The owner confirmed Yandex AI had already been connected. Absence of credentials in the local checkout does not establish anything about hosted configuration. Both the existing llm.api.cloud.yandex.net and documented ai.api.cloud.yandex.net Chat Completions endpoints answered the same unauthenticated model-URI validation probe; no authenticated provider call was made and the endpoint is not a proven outage cause. Existing endpoint, configured model overrides and credentials were left unchanged.

The adapter now classifies HTTP 400/422, 401, 403, 404, 429 and other failures, plus empty successful responses. The gateway returns only a safe issue code. The UI distinguishes missing configuration in this server process from a failed configured provider. No upstream response body, credentials or user text are returned in diagnostics. Actual hosted failure remains unverified without server settings/log access or deployment of the diagnostic change.

Additional regression tests cover safe provider errors, configured live-mode success, preservation of the model override and fallback diagnosis propagation. Final verification: 34 test files, 141 tests pass; TypeScript and production build pass.
