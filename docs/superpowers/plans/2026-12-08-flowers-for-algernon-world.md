# План: мир «Цветы для Элджернона»

## Файлы

- `content/media/{places,portraits}/flowers-for-algernon/*` — 16 WebP
- `docs/art/2026-12-08-flowers-for-algernon-art-manifest.json` + review
- `src/lib/flowers-for-algernon-chapters.ts`
- `src/lib/worlds/flowers-for-algernon.ts` + `flowers-for-algernon-quiz.ts`
- `src/lib/flowers-for-algernon.test.ts`
- Wiring: registry, works, catalog, plans, book-workspaces, reading-progress, discussion-target, work-prompts, gateway, story-guides.test, catalog tests, WORLD_ROADMAP, QA

## Задачи

1. Принять ZIP: ресайз (шапка 1600×900, портреты 768×1024, места 1200×900), манифест с sha256.
2. Payload: 17 отчётов, unlock-границы, 8 разборов, quiz 4+2.
3. Wiring + тесты (spoiler gates, манифест, companion prompts).
4. `npm test`, `npm run build`, PR с `main`.

## Проверка

Локально: тесты и сборка. После мержа: `/api/health`, `/work/flowers-for-algernon`, хеши изображений.
