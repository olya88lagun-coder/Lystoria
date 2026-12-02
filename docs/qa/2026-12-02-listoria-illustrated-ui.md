# Illustrated Listoria interface — verification

## Implemented

- Room with a separate painted background, live HTML title/actions, active-work bookmark, filterable shelf and word-game entry.
- Common navigation and responsive bottom navigation; payment promotions removed from the catalogue and access gate.
- Illustrated world header, direct tab links, selectable large character portraits and relation sidebar. Future characters remain anonymous; existing world API and access checks are retained.
- Geographic journey map using a Natural Earth geometry reference, watercolor art and GPS-positioned interactive pins. Format filters, era filter, era view, zoom/reset and place-to-world links work. Counts derive from actual bookmarks and grants. Approximate fictional locations are labelled.
- Diary index using existing notes; a four-word starter game with answer feedback and explanations.

## Verification performed

- `npm test`: 32 files, 122 tests passing, including new tests for empty journeys, backward bookmark filtering, denied access, format filtering and progress.
- `npx tsc --noEmit`: passing.
- `npx next build`: production compilation, type checking and static generation passing.
- `git diff --check`: passing.
- Browser QA on local development server: room navigation, first-chapter persistence, cast selection (Woland/Berlioz), relation sidebar, map pin selection and zoom, word answer feedback, diary empty state.
- Desktop screenshots compared with the three approved concept images. At 390 px, room and map fit without horizontal document overflow; selected-character relationships remain available. Horizontal work tabs scroll independently.
- Independent code review found two P2 issues: an unknown-duration film incorrectly displayed a 0% meter, and the relation list was hidden on mobile. Both corrected. Film timecode remains visible without inventing an unknown percentage.

## Boundaries

- This is a source-branch implementation. The existing hosted app has not been republished by this work.
- Live Yandex model responses and production Cursor identity were not exercised by local UI QA.
- Custom-work ingestion, persistent vocabulary/repetition and the final reflective conversation are follow-up features, not part of this visual implementation.
- Existing prepared story guides remain authoritative. The Beartown shelf progress reflects the available curated path ending at chapter 24; this does not claim the full source novel has only 24 chapters.
- Map watercolor terrain is decorative. Location coordinates use the documented equirectangular projection; geographical boundaries are not a political or historical atlas.

## Art and references

Approved references are in `docs/design/listoria/`. Production art is in `public/art/` and the world-specific header is behind the existing media route in `content/media/places/master-and-margarita/`. Generated illustration assets are stored separately from live interface text and controls. Natural Earth source attribution is in `public/data/README.md`.
