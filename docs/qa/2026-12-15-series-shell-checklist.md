# Чеклист: следующий сериал на SeriesShell

15 декабря 2026. Не добавлять имена кандидатов в `WORLD_ROADMAP` — только этот каркас.

## Обязательно

1. `Work` с `kind: "series"` в `works.ts`.
2. `World` с `episodeGuides`, `unlockedAt` на узлах, опционально `layerLabels`.
3. Регистрация в `getSeriesShell` / `shells` (`SeriesShellConfig`):
   - `progressProfile`: `closedMini` | `longRunning`
   - `quizGate`: `endOfSeries` | `endOfSeason` | `off`
   - `seasons[]`, `worldAxes[]`, `about`, `copy`, `skinClass`
4. Тест: shell находится, quiz-gate и вкладки резолвятся.
5. Art: cover/header + места/портреты по мере надобности.
   - Для **сериалов** — киношный фотореализм (кадр/still), не масляная «живопись» как у книжных миров.
   - Портреты героев сериала — с узнаваемым сходством с актёрами.
6. Без нового `*-series-workspace.tsx` — хватает конфига.

## Опционально

- `beatSheets` (эпизодные/сезонные листы)
- Cinema-spread still / atmosphere в `about`
- CSS skin `.series-{id}` рядом с общими film-стилями

## Reference

Чернобыль: `src/lib/series-shell.ts` + `chernobyl-content.ts` + world `chernobyl`.
