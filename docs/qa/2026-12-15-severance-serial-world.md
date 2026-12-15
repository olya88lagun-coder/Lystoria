# «Разделение» — сериальный мир S1+S2 (локальная проверка)

15 декабря 2026 (Asia/Yekaterinburg). Ветка `cursor/severance-serial-world-34a1`.

## Что сделано

- `SeriesShellConfig` для `severance`: `longRunning`, `quizGate: endOfSeason`, сезоны 1×9 и 2×10, оси этаж / снаружи / компания, skin `.severance-series`.
- About: идея, создание, watch-for, still/atmosphere, источники Apple TV Press — без спойлеров финалов при нулевой закладке.
- Мир: 19 `episodeGuides`, герои/связи/места/timeline/разборы, `understandingChecks` для S1 и S2 (по 6 вопросов).
- Redact + `SeriesWorkspace`: сезонный quiz; mid-S2 не открывает quiz; S01E09 → S1, S02E10 → S2.
- Каталог: `hasWorld`, materials, blurb; статус `partial` (не в `readyWorldIds`, не в free personal beta).
- Art: киношный фотореализм (места + портреты с likeness актёров) + [манифест](../art/2026-12-15-severance-art-manifest.json).

## Локальные проверки

- `npx tsc --noEmit`
- `npm test` (в т.ч. `severance.test.ts`, `series-shell.test.ts`, catalog readiness)
- Фокус: quiz gates S01E09 / S02E05 / S02E10; unlock S1 vs S2; media paths on disk

## Ещё не сделано / границы

- Браузерный проход `/work/severance` (4 вкладки) на телефоне и production publish.
- По желанию: дожать отдельные кадры после браузерной приёмки.
- Повышение `readyWorldIds` / «Мир создан» — только после установки на сайт.
- Живой Yandex по страницам «Разделения» не проверялся.
- Production-прогресс пользователей не менять ради тестов.
