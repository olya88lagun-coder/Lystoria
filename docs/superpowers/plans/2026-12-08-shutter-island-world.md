# План: мир «Остров проклятых»

## Файлы

- `content/media/places/shutter-island/*`, `content/media/portraits/shutter-island/*`
- `docs/art/2026-12-08-shutter-island-art-manifest.json` + review
- `src/lib/worlds/shutter-island.ts` (+ quiz при необходимости)
- `src/lib/worlds/registry.ts`, `works.ts`, `catalog.ts`, `plans.ts`
- `src/components/shutter-island-film-workspace.tsx` (или reuse Prestige/Arrival shell)
- `src/lib/discussion-target.ts`, media/header helpers как у Arrival
- тесты + `docs/qa/2026-12-08-shutter-island-world.md`
- `WORLD_ROADMAP.md`

## Задачи

1. Обработать ZIP → WebP, манифест, review  
2. World payload (герои/места/timeline/разборы/quiz)  
3. Workspace + wiring (tabs, progress, spoiler gate)  
4. Free access + media gate  
5. Tests, build, roadmap, PR  

## Проверки

`npm test`, `npm run build`, локальный `/work/shutter-island`, guest media 403 на закрытых кадрах.
