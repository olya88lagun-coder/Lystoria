# Contextual discussion acceptance

- Character discussion opens a visible subject banner; place detail now has a discussion action. No question is sent automatically.
- Subject-specific suggestions come from already-open curated topics. Names and facts are resolved from unlocked world data on the server. Thin-world requests cannot introduce curated subject facts.
- Added optional discussionKey to local chat storage. General, character and place conversations remain separate; legacy messages remain in general discussion. Later-bookmark messages are excluded from display and outbound history.
- Endpoint returns the authoritative bookmark used for generation. Unmounted chats abort pending requests and discard results. This fixes the review finding concerning replies generated after a concurrent progress update.
- Full suite: 56 files / 214 tests passed. Final punctuation-only cleanup passed all 20 targeted discussion, gateway and endpoint tests.
- Production webpack build and TypeScript passed for the functional changes; final artifact rebuilt after punctuation cleanup.
- Real local browser: Berlioz discussion, prepared answer about his certainty; return to whole-book discussion; separate pond discussion and factual answer; chapter 19 to chapter 1 hides previous messages and later facts; chapter 19 restored.
- Mobile at 390 × 844: subject action, wrapping questions and replies fit without horizontal overflow. Viewport override reset.
- Yandex is not configured in this local environment. Actual prepared-material answers verified; provider payload grounding checked with mocked provider tests.
- Independent review finding fixed and re-reviewed; no remaining concrete defects.
- Local review only; no production publication requested for this step.
