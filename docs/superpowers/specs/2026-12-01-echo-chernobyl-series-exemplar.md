# Эхо — «Чернобыль» как эталон сериала

Дата: 2026-12-01 (Asia/Yekaterinburg)  
Статус: ✅ эталон сериала (паритет с книжным МиМ)

## Паритет с книжным эталоном (МиМ)

| Слой | Книга (МиМ) | Сериал (Чернобыль) |
|---|---|---|
| Закладка | главы | `SxxExx` + prev/next по порядку гайдов |
| Герои | портреты + силуэты | портреты + свой силуэт + cool ash rim |
| Атлас | места + оси | АЭС / Припять / Власть + фото мест + свой fog |
| Атмосфера / обложка | да | да |
| Чипы ИИ | по главе | по серии |
| Локальный ИИ | курируемые матчи | матчи по графиту / шахтёрам / зачистке / местам |
| Ритуал | 5 мотивов | 5 мотивов (E1–E5) |
| Дневник / промпты | «глава» | «серия» на episode-закладке |

## Style card

Cool desaturated documentary painterly: ash, concrete, sodium amber, muted teal-grey. No text/logos. Vertical 3:4 portraits; 4:3 places; 16:9 atmosphere.

## Шаблон для следующих сериалов

- `episodeGuides` — источник порядка закладок (не raw max episode)
- select value: `${season}-${episode}`
- `ep()` label: `S${pad}E${pad}`
- локальный ИИ: aliases к `confusionNodes` / `places` мира
- `portraitStyleForWorld(workId)` + свой `placeFogSrc`
