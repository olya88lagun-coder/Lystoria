# Листория — шаблон сериального workspace (контракт данных)

Дата: 15 декабря 2026 (Asia/Yekaterinburg)  
Статус: **утверждено** (15.12.2026) — контракт данных → shared shell; Чернобыль как reference  
Опора: эталон «Чернобыль» ([сериальный эталон](2026-12-15-chernobyl-serial-exemplar-design.md), [киноразворот About](2026-12-15-chernobyl-cinema-spread-design.md)); UI-уровень фильмов — «Престиж».  
Кандидаты следующих сериалов в этот документ и в `WORLD_ROADMAP` **не записывать** — только абстрактный шаблон.

## Intent / why

Сейчас оболочка сериала живёт как `chernobyl-*`. Следующий длинный сериал (ситком или эпос) иначе снова получит копию компонента. Нужен путь, при котором новый сериал = **данные + ассеты + тонкий skin**, без новой 4-вкладочной оболочки.

## Goals

1. Один контракт `SeriesShellConfig` (или рядом с `World`), из которого читает общий `SeriesWorkspace`.
2. Один reference: Чернобыль переводится на контракт без регрессии UX.
3. Два профиля прогресса в контракте: `closedMini` и `longRunning` — покрывают мини-сериалы и многосезонные без форка UI.
4. Чеклист сборки следующего сериала: что обязательно заполнить, что опционально.

## Non-goals

- Добавлять конкретные новые сериалы в код или roadmap в этом этапе.
- SchoolStudy / книжный стек.
- Менять модель доступа, биллинг, identity.
- Полный rewrite всех film workspaces.

## Anti-goals

- «Шаблон», который на деле только CSS-класс на chernobyl-компоненте.
- Жёстко зашитые оси «АЭС / Припять / власть» в shared UI.
- Один quiz-gate «после E05» для всех сериалов.
- Писать wishlist-названия в `WORLD_ROADMAP`.

## Approaches (решение)

| | Суть | Для сборки следующих |
|---|---|---|
| **1. Контракт данных → shell** *(выбрано)* | Сначала типы/хелперы unlock + about/episode schema; Чернобыль на контракт; потом `SeriesWorkspace` | Новый сериал = модуль данных |
| 2. Сначала вынести UI | Общий компонент, данные копипастой | Быстрее картинка, контракт расползётся |
| 3. Два независимых профиля UI | `MiniSeriesWorkspace` + `LongSeriesWorkspace` | Дубль правок, два эталона |

**Решение:** **1**. Дополнительно внутри контракта — поле `progressProfile: "closedMini" | "longRunning"` (не два UI).

Почему так легче потом:
- ситкомы и эпосы отличаются **политикой спойлеров и шагом прогресса**, не сеткой вкладок;
- оси мира, about-слоты и quiz-gate — данные;
- Чернобыль остаётся живым тестом контракта.

## Контракт (черновик для builder)

```ts
type SeriesProgressProfile = "closedMini" | "longRunning"

type SeriesShellConfig = {
  workId: string
  sections: readonly ["about", "world", "discuss", "records"] // фиксированы
  progressProfile: SeriesProgressProfile
  /** closedMini: quiz после last episode сезона-финала; longRunning: после seasonComplete или off */
  quizGate: "endOfSeries" | "endOfSeason" | "off"
  seasons: { season: number; episodeCount: number; title?: string }[]
  /** Редакционные оси мира — подписи и id для группировки мест/событий */
  worldAxes: { id: string; label: string }[]
  about: {
    eyebrow: string
    title: string
    lead: string
    idea?: { title: string; body: string }
    makingOf?: { title: string; body?: string; facts?: { title: string; body: string }[] }
    watchFor?: { title: string; body: string }[]
    still?: { imageSrc: string; caption: string; alt: string }
    atmosphere?: { imageSrc: string; alt: string }[]
    sources?: { label: string; url: string }[]
  }
  /** Опциональные листы по серии/сезону — одна схема на все сериалы */
  beatSheets?: {
    season: number
    episode?: number // нет episode = сезонная карточка
    title: string
    observations: string[] // без спойлеров вперёд
    axisIds?: string[]
    discussHint?: string
  }[]
}
```

### Правила unlock (хелперы, не UI)

- Материалы мира: как сейчас — `unlockedAt` на узлах `World` + `isUnlocked(bookmark)`.
- `closedMini`: «серия завершена» = last episode финального сезона; кнопка convenience ставит этот bookmark.
- `longRunning`: UI прогресса умеет **сезон** (обязательно) и **серию** (желательно); «сезон просмотрен» = bookmark на последней серии сезона или явный season-complete helper; quiz только при `endOfSeason` / `endOfSeries`.
- About до первой серии — без спойлеров финала сезона/сериала (редакционное правило + тесты на запретные слова по work).

### Shell UI

- `SeriesWorkspace` читает `getSeriesShell(workId)` + `getWorld(workId)`.
- Вкладки, progress strip, discuss/quiz/records — общие.
- Skin: class `series-{workId}` для точечной атмосферы (как cinema-spread у Чернобыля), без форка разметки.
- Миграция: `ChernobylSeriesWorkspace` → тонкая обёртка или удаление после перевода на `SeriesWorkspace`.

## Порядок внедрения (после утверждения)

1. Спека утверждена → план TDD: типы, hелперы quiz/progress, тест «Чернобыль ≡ контракт».
2. Вынести about/content Чернобыля в `SeriesShellConfig`.
3. Заменить dedicated workspace на shared (без смены пользовательского UX Чернобыля).
4. Канон-маршрут сборки: [docs/qa/2026-12-15-series-shell-checklist.md](../../qa/2026-12-15-series-shell-checklist.md) (профиль, этапы, `seasons`, UI, art, приёмка).
5. Только потом брать следующий сериал в работу (имя — в чате, не в wishlist roadmap); вести строго по маршруту.

## Builder calls (зафиксированы здесь)

- Прогресс: два профиля в одном UI, не два компонента.
- Beat sheets опциональны на v1 контракта; Чернобыль может начать с пустого `beatSheets` и добавить позже.
- Имена будущих сериалов в roadmap не писать.

## Success

Новый сериал собирается без нового `*-series-workspace.tsx`: достаточно config + world + media + опционального CSS skin. Чернобыль на контракте проходит прежние exemplar-тесты.
