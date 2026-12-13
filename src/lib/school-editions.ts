/** Module IDs from the v2.3 passport. This records implementation, not editorial approval. */
export const schoolModuleIds = ["hero", "path", "atlas", "chronotope", "form-lab", "mirror", "sequence", "context", "dictionary", "essay", "quiz", "voices"] as const
export type SchoolModuleId = typeof schoolModuleIds[number]
export type SchoolModule = { id: SchoolModuleId; enabled: boolean; component: string; reason?: string }
function modules(onegin: boolean): SchoolModule[] {
  return schoolModuleIds.map(id => ({
    id, enabled: id === "chronotope" ? !onegin : id === "form-lab" ? onegin : true,
    component: ({ hero: "SchoolBookHero", path: "SchoolReadingPath", atlas: "WorkAtlas", chronotope: "SchoolStudy", "form-lab": "SchoolStanzaLab", mirror: "SchoolParallels", sequence: "SchoolSceneGallery", context: "SchoolStudy", dictionary: "SchoolStudy", essay: "SchoolComposition", quiz: "WorkActivitiesQuiz", voices: "SchoolStudy" })[id],
    ...(onegin && id === "chronotope" ? { reason: "Три переключаемых хронотопа относятся к композиции романа Булгакова. У Онегина сохранена своя линия событий в мире книги." } : !onegin && id === "form-lab" ? { reason: "Четырнадцатистрочная онегинская строфа неприменима к прозаическому роману." } : {}),
  }))
}
export const schoolEditions = {
  "crime-and-punishment": { chapters: 41, authorId: "fyodor-dostoevsky", hero: { path: "/places/crime-and-punishment/header.webp", gate: 0 }, og: "/og/crime-and-punishment.jpg", modules: modules(false).map(module => module.id === "quiz" ? { ...module, component: "BookUnderstandingCheck" } : module.id === "chronotope" ? { ...module, enabled: true, reason: "Сквозная линия событий по частям и главам; без трёх хронотопов Булгакова." } : module) },
  "eugene-onegin": { chapters: 8, authorId: "alexander-pushkin", hero: { path: "/places/eugene-onegin/header.webp", gate: 0 }, og: "/og/eugene-onegin.jpg", modules: modules(true) },
  "master-and-margarita": { chapters: 33, authorId: "mikhail-bulgakov", hero: { path: "/places/master-and-margarita/header.webp", gate: 0 }, og: "/og/master-and-margarita.jpg", modules: modules(false) },
} as const
