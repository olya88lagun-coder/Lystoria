# MiM companion grounding — verification

Date: 2026-12-04 (Asia/Yekaterinburg).

## Implemented

- Dense chapter-one/two confusion nodes for Woland, Berlioz certainty, and Moscow/Pilate link in `master-and-margarita.ts`.
- AI system prompt includes place notes and discussion questions; companion role named as fox guide.
- Local matcher accepts single strong title tokens (chip variants) and prefers confusion nodes over empty character stubs for «кто такой …».

## Automated verification

- `npm test`: 34 files, 147 tests passing (includes new MiM gateway/local regressions).
- `npx tsc --noEmit`: passing.

## Live / Yandex

- Before this change, production answered `local-stub` / `fallbackReason: "not_configured"` for companion chips.
- App secrets `YANDEX_API_KEY` and `YANDEX_FOLDER_ID` are bound.
- Publish from this feature branch produced a Cursor **preview** only (`previewOnly: not_on_default_branch`, slug `echo-reading`). Production `lystoria.ru` updates after merge to the default branch and Republish.
- Expected after that: chapter-1 chips return prepared scene facts even if Yandex is down; with keys live, `mode: "yandex"` and the same facts in the outbound prompt.
- Review catch: removed a loose «кто такой» node fallback that could hijack multi-token titles sharing one name (e.g. Пилат).
