# «Чернобыль» — сериальный эталон (локальная проверка)

15 декабря 2026 (Asia/Yekaterinburg). Ветка `cursor/chernobyl-serial-exemplar-34a1`.

## Что сделано

- 4 раздела: О сериале / Мир / Обсудить / Мои записи (`ChernobylSeriesWorkspace`).
- About: сквозная идея + история создания (Мейзин, podcast, Ignalina/Vilnius) + источники процесса.
- Посерийный unlock; quiz (4 observation + 2 reflection) с E05; кнопка «мини-сериал просмотрен» ставит E05.
- 7 разборов с `discussionQuestion` и prose факт/драма/интерпретация; timeline со связями; каталог materials обновлён (статус пока `partial`).

## Локальные проверки

- `npx vitest run` — см. CI / локальный прогон агента.
- `npx tsc --noEmit` — успешно.
- Фокус: `chernobyl-workspace`, `chernobyl.test`, `chernobyl-exemplar`.

## Ещё не сделано / границы

- Браузерный проход на телефоне и production publish.
- Конвертация JPG → WebP + art-манифест (базовые JPG сохранены).
- Повышение `readyWorldIds` / «Мир создан» — отдельным шагом после установки на сайт.
- Живой Yandex по страницам Чернобыля не проверялся.
