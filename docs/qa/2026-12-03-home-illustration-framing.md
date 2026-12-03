# Homepage illustration refinement — 2026-12-03

Scope: local preview of the homepage in response to the cropped fox and the visually repetitive paper background. No deployment performed.

## Changes

- Fit the room illustration by height with a 24px top inset on desktop, preserving the fox's ears and full figure. Fade its left edge into the green background.
- Keep a separate mobile crop with a gradual lower fade into the text area.
- Reuse the existing world-map illustration as a subdued background at the outer edges of the catalog and feature sections. Fade its upper and lower edges; hide it on narrow screens for readability.
- Add existing illustrated covers to the Books, Films and Series links. Cover movement on hover respects reduced-motion preferences; decorative covers are hidden from accessible link names.

## Validation

- Homepage component tests: 2 passed.
- `npx next build --webpack`: passed, including TypeScript.
- `git diff --check`: passed.
- Impeccable detector: no findings.
- Browser inspection at 1920×1080 and 390×844: fox visible, artwork edges fade, covers load, no horizontal overflow. Keyboard focus remains visible on format links.
- Local production preview: http://127.0.0.1:4319/.

The full test suite was not rerun for these presentation-only changes. No catalog data, subscription rules or saved progress behavior changed.
