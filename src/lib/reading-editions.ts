import { crimeChapters, crimeChapterLabel } from "./crime-chapters"

/** Public structure and editorial presentation only. Chapter-gated content stays server-only. */
export const readingEditions = {
  "eugene-onegin": {
    title: ["Евгений", "Онегин"], meta: "Роман в стихах · 8 глав", quizMode: "facts",
    lead: "Что стоит за холодностью Онегина, письмом Татьяны и выбором героев? Разберёмся шаг за шагом.",
    caption: "Петербург. Деревня. Дорога.",
    introTitle: ["Знакомый роман —", "новые вопросы."],
    intro: "Сначала разберёмся, кто есть кто и что происходит. Затем рассмотрим ключевые сцены, язык романа и разные объяснения поступков. Можно идти по шагам или сразу открыть интересующий раздел.",
    tools: "Рассмотреть текст ближе", toolsHint: "Строфа, письма, слова и контекст",
    scope: "восемь глав романа Пушкина. Отрывки путешествия и незавершённая десятая глава не входят в путь из восьми глав.",
    source: { label: "Текст и оглавление · Русская виртуальная библиотека", url: "https://rvb.ru/pushkin/01text/04onegin/01onegin/0836.htm" },
    groups: [{ label: "Восемь глав — один путь", start: 1, end: 8 }],
    chapterCovers: [
      { index: 1, src: "chapters/chapter-01.png", alt: "Петербургская юность Онегина" },
      { index: 2, src: "chapters/chapter-02.png", alt: "Дом Лариных" },
      { index: 3, src: "chapters/chapter-03.png", alt: "Письмо Татьяны" },
      { index: 4, src: "chapters/chapter-04.png", alt: "Разговор Татьяны и Онегина в саду" },
      { index: 5, src: "chapters/chapter-05.png", alt: "Сон Татьяны" },
      { index: 6, src: "chapters/chapter-06.png", alt: "Дуэль Онегина и Ленского" },
      { index: 7, src: "chapters/chapter-07.png", alt: "Татьяна в московском доме" },
      { index: 8, src: "chapters/chapter-08.png", alt: "Последняя встреча Татьяны и Онегина на балу" },
    ],
  },
  "master-and-margarita": {
    title: ["Мастер", "и Маргарита"], meta: "Роман · 2 части и эпилог", quizMode: "facts",
    lead: "У каждого чуда есть вопрос. Пройти между двумя городами, услышать разные голоса и составить своё прочтение.",
    caption: "Москва. Ершалаим. Между мирами.",
    introTitle: ["За странным сюжетом —", "человеческий выбор."],
    intro: "Здесь полезно задавать два вопроса: что произошло и кто об этом рассказывает? Слова героя, событие и наше толкование могут вести в разные стороны.",
    tools: "Разобраться в устройстве романа", toolsHint: "Время, параллели, слова и контекст",
    scope: "две части романа Булгакова и эпилог. Нумерация глав сквозная.",
    source: { label: "Текст и оглавление · Михаил Булгаков", url: "https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya" },
    groups: [{ label: "Часть первая", start: 1, end: 18 }, { label: "Часть вторая", start: 19, end: 32 }, { label: "После финала", start: 33, end: 33 }],
    chapterCovers: [
      { index: 1, label: "Часть первая", src: "chapters/part-01.webp", alt: "Разговор на Патриарших прудах" },
      { index: 19, label: "Часть вторая", src: "chapters/part-02.webp", alt: "Ночная терраса над Москвой" },
      { index: 33, label: "Эпилог", src: "chapters/epilogue.webp", alt: "Лунная дорога" },
    ],
  },
  "crime-and-punishment": {
    title: ["Преступление", "и наказание"], meta: "Роман · 6 частей и эпилог", quizMode: "mixed",
    lead: "Человек больше своей идеи. Пройти по жаркому Петербургу, услышать спор голосов и проверить собственную мысль.",
    caption: "Петербург. Комнаты. Пороги.",
    introTitle: ["За громкой идеей —", "живой человек."],
    intro: "Что говорит герой, что делает и как объясняет сделанное? Сопоставляйте эти три линии. Чужая версия, самооправдание и наблюдаемое событие не всегда совпадают.",
    tools: "Разобраться в споре голосов", toolsHint: "Поступки, сны, параллели и контекст",
    scope: "шесть частей романа Достоевского и две главы эпилога. Здесь 41 последовательная закладка; в вашем издании главы нумеруются внутри частей.",
    source: { label: "Текст и оглавление · Библиотека Комарова", url: "https://ilibrary.ru/text/69/index.html" },
    groups: [...new Set(crimeChapters.map(chapter => chapter.part))].map(part => {
      const chapters = crimeChapters.filter(chapter => chapter.part === part)
      return { label: part === "Эпилог" ? part : "Часть " + part, start: chapters[0].index, end: chapters.at(-1)!.index }
    }),
    chapterCovers: [
      { index: 1, label: "Часть I", src: "chapters/part-01.webp", alt: "Лестница над петербургским двором" },
      { index: 8, label: "Часть II", src: "chapters/part-02.webp", alt: "Лихорадка в комнате Раскольникова" },
      { index: 15, label: "Часть III", src: "chapters/part-03.webp", alt: "Встреча семьи в Петербурге" },
      { index: 21, label: "Часть IV", src: "chapters/part-04.webp", alt: "Соня и нравственный выбор" },
      { index: 27, label: "Часть V", src: "chapters/part-05.webp", alt: "Сострадание в трактире" },
      { index: 32, label: "Часть VI", src: "chapters/part-06.webp", alt: "Рассветная набережная" },
      { index: 40, label: "Эпилог", src: "chapters/epilogue.webp", alt: "Рассвет в сибирской камере" },
    ],
  },
} as const
export function isReadingEdition(id: string): id is keyof typeof readingEditions { return Object.hasOwn(readingEditions, id) }
export function readingEdition(id: string) {
  if (!isReadingEdition(id)) throw new Error("Reading edition not configured: " + id)
  return readingEditions[id]
}
export function readingUnitLabel(id: string, index: number) {
  return id === "crime-and-punishment" ? crimeChapterLabel(index) : id === "master-and-margarita" && index === 33 ? "Эпилог" : "Глава " + index
}
export function readingUnitNumber(id: string, index: number) {
  return id === "crime-and-punishment" ? crimeChapters[index - 1]?.chapter ?? index : id === "master-and-margarita" && index === 33 ? "Эпилог" : index
}
