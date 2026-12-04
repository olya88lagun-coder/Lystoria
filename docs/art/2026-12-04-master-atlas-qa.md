# Master atlas acceptance

- Existing six place images retained; no new artwork or dependencies.
- Added scene references to existing timeline events. getPlaceContext filters both events and participants by the reading boundary. Server redaction removes references to closed places and people.
- Desktop 1440 × 1000: three columns, approximately 359 × 269 px place images; all six images loaded, no horizontal overflow. Selected place shows a large image beside context and people.
- Mobile 390 × 844: one 327 px column for places and detail; no horizontal overflow.
- Pointer selection: Variety Theatre detail receives focus. Character button opens Korovyev's selected cast detail and focuses it.
- Keyboard Enter selects the apartment. Timeline place navigation opens the appropriate detail.
- Changed local progress from chapter 19 to chapter 1 after selecting the apartment: only two initial places remain, detail falls back to the ponds, no later events or people visible. Chapter zero shows a clear start-reading state. Restored local chapter 19 afterward.
- Full suite: 54 files, 208 tests passed. Production webpack build and TypeScript passed.
- Independent review: no concrete defects. Future hardening could centralize reference redaction for unlocked.timeline as well; current curated references are validated to be available at each event's own chapter.
- Other worlds retain the existing atlas. No production publication performed.
