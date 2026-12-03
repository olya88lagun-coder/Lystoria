# Daily Six Words — design

## Goal
A new daily game on `/games`: exactly **6 words per UTC day**, with attraction effects so people return tomorrow.

## Rules
- Words come from the existing 100-word literary deck.
- Selection is deterministic by UTC day (same set for everyone that day).
- Progress and streak live in `localStorage`.
- Free practice of the full deck stays available as a secondary mode.

## Attraction effects
1. **Six copper beads** — fill and pulse as words are solved.
2. **Word entrance** — soft rise/fade when the next headword appears.
3. **Answer feedback** — glow on correct, brief shake on wrong; fox panel shifts mood class.
4. **Finish ritual** — celebration panel, streak count, countdown to next UTC midnight.

## Home
Room «слово дня» CTA points into the daily six challenge.
