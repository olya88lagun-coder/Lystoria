# Листория: illustrated interface

Approved visual references: [room](../../design/listoria/room-reference.webp), [world](../../design/listoria/world-reference.webp), and [journeys](../../design/listoria/journeys-reference.webp). The user explicitly requested faithful implementation of all three screens on 2026-12-02.

## Intent

Recreate the illustrated room, literary character world, and personal travel atlas as live responsive interfaces. Reuse existing Next.js, world API, access control, bookmarks, conversations and diary. Preserve actual personal progress; never seed fictional user activity to resemble the mockups.

## Visual contract

Forest green, copper, warm parchment, expressive literary serif typography and hand-painted artwork. Separate background art from HTML controls and text. The fox follows the approved first illustration with the corrected tail. Use the mockups' composition, not the images as a flattened functional interface. World-specific art stays behind the existing media route.

## Screens

- Room: immersive illustrated hero, live active work and bookmark, conversation link, current shelf, daily word entry. Navigation: room, worlds, journeys, games, diary. No subscription promotions.
- World: illustrated panoramic header, live bookmark, parchment navigation and large interactive portrait graph with selected-person sidebar. Preserve all existing tabs including bookmark editing, discussion, explanations, atlas, diary and dossier. No later names or relations before their bookmark.
- Journeys: functional geographical map and era navigation. Derive visited places and totals from actual bookmarks and access. Separate setting from author nationality/year. Empty users see an honest invitation with unvisited destinations, not invented achievements. Filters, place selection, zoom and era selection work.

## Scope and verification

No payment/backend/auth redesign; no platform migration. Add lightweight word-game and diary entry pages where the approved navigation needs working destinations. Map coordinates use real geographical data; fictional places are explicitly marked approximate. Check TypeScript, existing tests, targeted tests for bookmark/access gating and progress, production build, desktop and narrow layouts. Prepare a reviewable Git branch; deployment remains on the existing hosting platform.

## Product decision during implementation

The user selected a future library that accepts any work for personal progress, notes and conversation, plus separately curated worlds for verified characters, maps and structured discussion. This UI implementation keeps the current curated catalogue and does not yet add custom-work ingestion. Curated worlds share the same interface; artwork and progress units differ by book, film or series. Proposed future free/paid title lists are provisional, with no subscription launch planned in the next month. The personal owner's existing full-library entitlement remains unchanged.
