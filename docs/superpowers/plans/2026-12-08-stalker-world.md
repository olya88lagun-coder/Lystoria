# План: мир «Сталкер»

## Файлы

- `content/media/places/stalker/*`, `content/media/portraits/stalker/*`
- `docs/art/2026-12-08-stalker-art-manifest.json` + review
- `src/lib/worlds/stalker.ts`
- `src/lib/stalker-workspace.ts`
- `src/components/stalker-film-workspace.tsx`
- `src/lib/worlds/registry.ts`, `works.ts`, `catalog.ts`, `plans.ts`
- `src/lib/discussion-target.ts`, `media-access.ts`, `api/media`, `ai/gateway.ts`
- тесты + `docs/qa/2026-12-08-stalker-world.md`
- `WORLD_ROADMAP.md`

## Задачи

1. Скопировать 12 WebP (без перекодирования, как Остров), манифест хешей, review  
2. World: 5 героев, 5 мест пути + порог только в разборе, ось `zone-path`, 7 разборов, 6 вопросов  
3. Workspace на 4 вкладки; прогресс «Фильм просмотрен» (163 мин)  
4. Free personal beta + media gate (шапка публична)  
5. Tests, build, roadmap; плашка «Мир создан» — отдельным выпуском после продакшена  

## Проверки

`npm test`, `npm run build`, guest 403 на портретах без гранта, шапка открыта.
