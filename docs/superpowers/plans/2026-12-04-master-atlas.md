# Master atlas implementation plan

**Goal:** Complete the approved next step: large illustrated places, readable descriptions, connections to characters and events, all bounded by reading progress.

**Architecture:** Keep existing six illustrations and two narrative lines. Add optional place and character references to timeline events. Redact future references on the server. A dedicated MasterAtlas renders the book's gallery; other works keep WorkAtlas. Character buttons open the existing cast gallery.

**Tech stack:** Existing Next.js, React, TypeScript, CSS and Vitest. No dependencies, new tabs or generated art.

**Scope:** Local review alongside the unshipped character gallery. Publication is a separate step.

**Review focus:** Reducing the chapter after selecting a late place; locked participant references on an already-open event; no chapters completed; keyboard selection and focus; mobile image size and overflow.

- [x] Add regression tests for event/place connections, server redaction and early/empty gallery rendering. Observe failure.
- [x] Add optional timeline references, curate associations using existing events, filter server references and implement getPlaceContext.
- [x] Add MasterAtlas: three desktop columns, one on phones, large detail with related characters/events, two reading-order timelines with place navigation. Keep future places unnamed.
- [x] Wire character selection back into WorkCast; respect unlocked fallback when progress decreases.
- [x] Run targeted and full tests, webpack build and desktop/mobile UI checks. Save verification and commit locally.

