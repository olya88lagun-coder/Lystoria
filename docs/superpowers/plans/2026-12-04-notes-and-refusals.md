# Reader notes and provider refusal handling

User approved refusal handling, note management and return links from the room.

- Detect short generic provider refusals without rejecting literary quotations. Never retry automatically. Label a matching unlocked prepared answer; otherwise suggest available questions.
- Add search, editing and reversible deletion to work notes and the diary. Persist optional updatedAt and deletedAt fields; the trash view restores notes.
- Show three latest active notes in the room with links to the correct work section and note anchor.
- Preserve quote/comment text and original work/chapter metadata during edits. Keep storage local.

- [x] Add refusal and gateway regression tests; implement labelled fallback and suggestions.
- [x] Add note tests for search, editing, trash/restore, persistence and links; implement helpers and store actions.
- [x] Reuse an editable NoteCard in work notes and diary; add search, trash, notices and recent room notes.
- [x] Run full tests, build and desktop/mobile browser QA using marked local test data; review and commit locally.
- [x] Prepare for user review. No publication requested in this turn.

## Validation

- Full suite: 58 files, 221 tests passed, including refusal matching, prepared-answer source labels, no automatic retry, note persistence, links, and active counters.
- Production webpack build passed, including TypeScript and generation of all 29 pages. Restricted runs hit EPERM while creating build files; the authorized build outside the restricted runner completed successfully.
- Browser: created a marked local test note, edited it, rejected a blank edit, searched with ё/е normalization, moved it to trash, reloaded, restored it, and opened its exact anchor from the room. Chapter 19 and the previous quote remained unchanged.
- Desktop 1440×1000: correct note anchor and keyboard focus; no horizontal overflow. Mobile 390×844: search, note actions and editor fit the viewport. Temporary viewport override reset afterward.
- Independent review found trashed notes counted in taste and dossier. Both now use active notes; added a rendering regression test.
- Refusal behavior verified with mocked provider responses. No production credentials were copied locally and no live provider refusal was induced for this change.
- Notes remain stored in this browser. Clearing browser data removes active notes and trash.
