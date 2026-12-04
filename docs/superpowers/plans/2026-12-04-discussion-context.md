# Contextual discussion plan

Approved next step: opening discussion from a character or place carries that subject into the conversation, with chapter-safe suggestions and answers.

Keep the existing four book sections. A visible subject banner offers a return to whole-book discussion. Never auto-send a question. Store separate per-subject conversation threads with backward-compatible optional metadata. Filter messages beyond the current bookmark out of display and outbound history.

The client sends only a subject kind and id. Resolve names, scene facts and topic suggestions from unlocked server data; ignore closed or invalid subjects and closed-world access. Both the provider prompt and local fallback use the resolved subject. Existing general conversation and explanation remain available.

- [x] Test subject resolution, early/late availability, topic suggestions and thread filtering.
- [x] Implement shared subject resolution and server grounding; add outbound prompt and local response tests.
- [x] Wire character/place actions, subject banner, thread storage and chapter-safe history.
- [x] Run full tests and webpack build. Check real local conversation, chapter rollback, return to general discussion and mobile layout.
- [x] Commit locally for review; no publication requested in this turn.
