# Листория — «Разделение» (`severance`) как второй сериал на SeriesShell

Дата: 15 декабря 2026 (Asia/Yekaterinburg)  
Статус: **утверждено** (оба сезона, подход B; 15.12.2026)  
Объём: **сезоны 1 и 2** (согласовано в чате)  
Каркас: существующий `SeriesShellConfig` + `SeriesWorkspace` (Чернобыль — reference)  
Чеклист: [docs/qa/2026-12-15-series-shell-checklist.md](../../qa/2026-12-15-series-shell-checklist.md)

## Intent / why

Поднять «Разделение» с путеводителя до **полного сериального мира** по тому же классу пути, что Чернобыль/Престиж: четыре раздела, посерийная граница, идея + создание, герои/места, разборы, quiz, записи — **без новой React-оболочки**. Сразу оба вышедших сезона, чтобы шаблон `longRunning` проверился на реальном кейсе (не только на мини-сериале).

## Goals

1. Регистрация `SeriesShellConfig` для `severance`: `progressProfile: "longRunning"`, сезоны S1 (9) и S2 (10).
2. `World` с `episodeGuides` на все 19 серий; unlock материалов по закладке `season`+`episode`.
3. Редакционная плотность уровня эталона: роли, связи, оси мест, ~10–14 разборов с DQ, источники Apple TV Press + материалы о создании.
4. About: cinema-spread модули (idea, makingOf, watchFor, still/atmosphere, episodeChips) в стиле Чернобыля, но со своим skin.
5. **Quiz по сезонам** (после финала S1 и после финала S2) — см. Approaches; текущий одиночный `understandingCheck` для этого недостаточен.
6. Art-манифест + публичная обложка (уже есть); портреты/места/атмосфера — киношный фотореализм; портреты с likeness актёров.
7. Каталог: `hasWorld: true`, материалы как у сериала; «Мир создан» — только после publish + проверка сайта.

## Non-goals

- Сезон 3 и дальше (только зарезервировать место в `longRunning`).
- SchoolStudy / школьный стек.
- Friends / Тьма / Шерлок в том же PR.
- Энциклопедия теорий фанатов; полный walkthrough спойлеров вне unlock.
- Смена биллинга / identity / VPS.
- Новая `*-series-workspace.tsx`.

## Anti-goals

- Спойлер S2 (или поздних серий S1) при закладке раньше.
- Выдать фанатскую теорию за «факт сериала».
- Один quiz после S2 при обещании «оба сезона» как полноценного пути S1 (зритель S1 без проверки понимания).
- Скопировать тексты Чернобыля с заменой имён.

## Constraints

- Данные: `World` + `episodeGuides` + `world-redact` по bookmark.
- UI: только `getSeriesShell("severance")` → общий `SeriesWorkspace`.
- Production-прогресс не трогать ради тестов.
- Закрытый доступ как у Чернобыля/Престижа: **не** в `freePersonalBetaWorldIds` (builder call; совпадает с платными film/serial exemplars).
- Имена wishlist в roadmap не раздувать; «Разделение» уже в каталоге — статус «в работе» в `WORLD_ROADMAP` допустим.

## Approaches

### A — Оба сезона в данных + один quiz после S2 (`endOfSeries`)

Shell `longRunning`, контент S1+S2, `quizGate: "endOfSeries"`, один `understandingCheck` на S02E10.

- **Плюсы:** без расширения типов; быстрее к publish.
- **Минусы:** после S1 нет quiz; `endOfSeason` в shell остаётся неиспользованным; слабая проверка longRunning.

### B — Оба сезона + quiz на финале каждого сезона (рекомендуется)

Shell `longRunning`, `quizGate: "endOfSeason"`. Расширить модель: сезонные наборы вопросов (например `understandingChecks: [{ season, unlockedAt, questions }]` **или** поле на shell + redact), UI в `SeriesWorkspace` выбирает набор текущего сезона. Контент S1 и S2 полной плотности.

- **Плюсы:** честный путь для зрителя одного сезона; проверяет контракт longRunning; нужно Friends/GoT позже всё равно.
- **Минусы:** чуть больше инженерии в redact/workspace/tests.

### C — S1 полный мир, S2 только guides + пустые оси

Быстрый каркас S2 без разборов/quiz.

- **Плюсы:** меньше текстов.
- **Минусы:** противоречит «сразу оба»; риск пустых серий и partial надолго.

**Выбор:** **B** (зафиксировано решением «сразу оба» + longRunning).

## How (принятые решения)

### Прогресс и граница

| | |
|---|---|
| Профиль | `longRunning` |
| Сезоны | `{ season: 1, episodeCount: 9, title: "Сезон 1" }`, `{ season: 2, episodeCount: 10, title: "Сезон 2" }` |
| Quiz gate | `endOfSeason` |
| Закладка | `kind: "episode"`; UI: выбор сезона + серии; prev/next в пределах сезона |
| Unlock | узлы с `unlockedAt: { kind:"episode", season, episode }` |
| «Сезон просмотрен» | кнопка ставит закладку на последний эпизод **текущего** сезона |

### Четыре раздела

| id | Содержание |
|---|---|
| about | Идея (согласие / две жизни / язык корпорации); making-of (дизайн офиса, тон); watch-for; still + atmosphere; chips S01–S02 |
| world | Герои/связи; места по осям; события |
| discuss | Разборы; companion/explain; quiz сезона; источники |
| records | Дневник; сохранение quiz по явной кнопке |

### Оси мира (builder call)

`office` · «Этаж» · `outside` · «Снаружи» · `company` · «Компания»  
(слой власти/ритуалов Lumon отдельно от «личного» снаружи; не путать с спойлерными локациями до unlock.)

### Редакция

- Герои: ядро MDR + ключевые фигуры руководства/снаружи; портреты с likeness актёров (киностиль, не «краски»).
- ~10–14 `confusionNodes` с DQ; распределение по сезонам (не всё в S1E01).
- Метка слоёв в prose где нужно: наблюдение / устройство сериала / интерпретация.
- Timeline с `characterIds` / `placeIds` где уместно.
- S2-материалы строго после соответствующих серий S2.

### Quiz

- S1: 4 observation + 2 reflection, unlock S01E09.
- S2: 4 observation + 2 reflection, unlock S02E10.
- Вопросы S1 не требуют знания S2.

### Инженерия shell (минимум для B)

1. Тип сезонных checks (на `World` и/или helper в `series-shell.ts`).
2. Redact отдаёт только check текущего/пройденного сезона без спойлеров следующего.
3. `SeriesWorkspace`: при `quizOpen` подставляет вопросы активного сезона; copy про «сезон», не «мини-сериал».
4. Тесты: gate S1E09 / S2E05 / S2E10; redact; регистрация shell.

### Арт

- Cover: `/brand/covers/severance.webp` (есть).
- Новые: atmosphere, silhouette, place fog, 8–12 портретов, 6–8 мест, still + 3 atmosphere frames для About.
- Манифест + хеши в `docs/art/`; киношные stills, портреты с likeness; без постерной графики с логотипами.
- Генерация/приёмка — отдельным проходом после data shell, как у фильмовых миров.

### Каталог / доступ

- `works.ts`: `hasWorld: true`, synopsis под закрытый мир.
- `catalog` materials: идея/создание, рисованный мир, герои, оси, разборы, quiz, заметки.
- Не в `freePersonalBetaWorldIds`.
- `readyWorldIds` — отдельным PR после publish.

## Left to the builder

- Точные тексты guide/quiz/разборов в рамках правил.
- Имена файлов (`severance-content.ts`, `severance-quiz.ts`, `worlds/severance.ts`).
- Точная форма API сезонных quizzes (одно поле vs массив).
- Порядок коммитов: shell-extension → world data → about/skin → art → tests → roadmap.
- Нужен ли beatSheet на ключевые серии.

## Acceptance (локально, до publish)

1. `/work/severance` открывает SeriesWorkspace (не guide-only).
2. Прогресс S1 и S2; материалы не светятся раньше закладки.
3. Quiz S1 на E09; quiz S2 на E10; mid-season quiz закрыт.
4. About с idea/makingOf без спойлеров финалов.
5. Тесты + `tsc`; визуальный проход desktop/mobile.
6. ROADMAP: статус «локально готово»; метка «Мир создан» — после сайта.

## Size

**Крупный этап:** два сезона контента + небольшое расширение quiz-модели + art-комплект. Сопоставим с одним film-world + долей сериального эталона, не с «маленьким PR метки».
