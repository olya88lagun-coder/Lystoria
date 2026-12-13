import "server-only"
import type { ClassicEducation, EraGuideCard } from "@/lib/classic-education"
import type { StudySource } from "@/lib/literary-study"
import { schoolOneginQuiz } from "./school-onegin-quiz"

const ch = (index: number) => ({ kind: "chapter" as const, index, label: `Глава ${index}` })
const pushkin = (chapter: number): StudySource => ({ label: `Пушкин · глава ${chapter} · РВБ`, url: `https://rvb.ru/pushkin/01text/04onegin/01onegin/0836-0${chapter}.htm` })
const master = (chapter: number): StudySource => ({ label: `Булгаков · глава ${chapter}`, url: `https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya/p${chapter}` })
const definitions: Record<string, string> = {
  nanya: "Женщина, которая ухаживает за ребёнком и участвует в его воспитании. В романе няня остаётся собеседницей выросшей Татьяны.",
  roman: "Крупное повествовательное произведение, в котором разворачиваются судьбы героев. В сценах чтения Татьяны речь идёт прежде всего о любовных романах.",
  madame: "Французское обращение к женщине: «госпожа». В начале романа так названа женщина, которая ухаживала за маленьким Онегиным.",
  monsieur: "Французское обращение к мужчине: «господин». В начале романа им обозначен французский воспитатель Онегина.",
  iamb: "Двусложный стихотворный размер с сильными местами на чётных слогах. Реальные словесные ударения могут пропускать сильное место; это видно в разборе строфы.",
  caesura: "Устойчивая пауза внутри стихотворной строки, повторяющаяся в определённом месте. Не всякая интонационная пауза является цезурой.",
  strofa: "Группа стихотворных строк, объединённых ритмом и рифмовкой. Онегинская строфа состоит из четырнадцати строк со своей схемой рифм.",
  enjambement: "Несовпадение границы стихотворной строки с границей синтаксической фразы: фраза продолжается в следующей строке.",
  epigraph: "Короткий текст перед произведением или его частью, который задаёт контекст дальнейшего чтения.",
}
const oneginContext: [string, string, string, number][] = [
  ["era-petersburg-day", "Один петербургский день", "В первой главе прогулка, обед, театр и бал складываются в повторяющийся распорядок. Это день конкретного героя: по нему нельзя описать жизнь всех дворян.", 1],
  ["era-french", "Французский в воспитании", "Рассказчик называет французского воспитателя Онегина и свободное владение языком. Отметьте, какие умения оказываются важны для признания в свете.", 1],
  ["era-village-house", "Семья в деревне", "Во второй главе рассказчик связывает семейный быт Лариных с привычками, праздниками и воспоминаниями родителей. Различайте его иронию и сообщаемые подробности.", 2],
  ["era-reading-girl", "Романы и язык чувства", "В начале третьей главы Татьяна переносит на себя и возлюбленного образы прочитанных романов. Найдите момент, где литературный образ помогает ей говорить, и момент, где он ограничивает взгляд.", 3],
  ["era-garden-rules", "Разговор вне гостиной", "Объяснение происходит в саду. Проследите, кто ведёт речь, какие правила предлагает собеседник и получает ли Татьяна возможность ответить. Это вопрос к сцене, а не общий закон поведения эпохи.", 4],
  ["era-ball-code", "Танец и чужой взгляд", "На именинах танец связывается с вниманием окружающих и ревностью. Выпишите действия героев прежде, чем объяснять их мотивы.", 5],
  ["era-duel-code", "Ритуал и возможность выбора", "В шестой главе названы секунданты, вызов и приготовления. Рассказчик показывает также, что примирение оставалось возможным. Обычай объясняет давление, но не делает выстрел неизбежным.", 6],
  ["era-study", "Следы читателя", "В кабинете Татьяна обращает внимание на книги и пометки. Какие сведения она получает непосредственно, а какие только предполагает о хозяине?", 7],
  ["era-late-light", "Светская сцена вновь", "В восьмой главе взгляды, поклоны и разговоры окружают новую встречу. Сравните эти жесты с первой главой, учитывая, что изменились и обстоятельства героев.", 8],
]

/** Chapter-safe editorial review; never mutate the older world package shared by other callers. */
export function reviewSchoolEducation(workId: string, education: ClassicEducation): ClassicEducation {
  if (!["eugene-onegin", "master-and-margarita"].includes(workId)) return education
  if (workId === "master-and-margarita") return {
    ...education,
    glossary: education.glossary.map(word => ({ ...word, source: master(word.unlockedAt?.kind === "chapter" ? word.unlockedAt.index : 33) })),
    eraGuide: education.eraGuide.map(card => ({ ...card, source: master(card.unlockedAt?.kind === "chapter" ? card.unlockedAt.index : 1) })),
    creationStory: education.creationStory.map(card => ({ ...card, source: { label: "Текст, оглавление и редакция романа", url: "https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya" } })),
  }
  return {
    ...education,
    glossary: [...education.glossary.filter(word => !["lancier", "vendetta", "cortege", "anacreon", "oui"].includes(word.id)).map(({ quote: _uncheckedQuote, ...word }) => ({
      ...word, meaning: definitions[word.id] ?? word.meaning,
      source: pushkin(word.unlockedAt?.kind === "chapter" ? word.unlockedAt.index : 8),
      ...(word.id === "eclogue" ? { context: "Глава III, строфа II. Онегин называет эклогой рассказ Ленского о домашнем круге Лариных.", unlockedAt: ch(3), source: pushkin(3) } : {}),
      ...(word.id === "ode" ? { context: "Глава IV, строфа XXXII. В споре о поэзии призывают сменить элегии одами.", unlockedAt: ch(4), source: pushkin(4) } : {}),
      ...(word.id === "album" ? { context: "Глава II, строфа XXXIII. В рассказе о молодости матери Татьяны названы альбомы со стихами.", source: pushkin(2) } : {}),
      ...(word.id === "samovar" ? { context: "Глава III, строфа XXXVII. Вечернее чаепитие в доме Лариных.", unlockedAt: ch(3), source: pushkin(3) } : {}),
      ...(["roman", "richardson", "rousseau"].includes(word.id) ? { context: "Глава II, строфа XXIX. Рассказ о чтении Татьяны.", unlockedAt: ch(2), source: pushkin(2) } : {}),
      ...(word.id === "grandison" ? { context: "Глава II, строфа XXX. Имя героя Ричардсона появляется в рассказе о молодости матери Татьяны и её знакомом.", unlockedAt: ch(2), source: pushkin(2) } : {}),
      ...(word.id === "theocrit" ? { term: "Феокрит", whyItMatters: "Сопоставьте отношение Онегина к античным поэтам и его интерес к Адаму Смиту. Перечень чтения становится частью иронического портрета.", context: "Глава I, строфа VII. Упомянут рядом с Гомером в рассказе об образовании Онегина.", unlockedAt: ch(1), source: pushkin(1) } : {}),
      ...(word.id === "pharaoh" ? { context: "Глава VIII, строфа XXXVII. Воображение героя уподоблено карточной игре.", whyItMatters: "Метафора связывает разрозненные видения с перемешиванием карт. Это не сцена игры Онегина за столом.", unlockedAt: ch(8), source: pushkin(8) } : {}),
      ...(word.id === "digression" ? { context: "Отступления повествователя внутри рассказа о героях.", whyItMatters: "Заметьте переход от события к воспоминанию, рассуждению или обращению к читателю." } : {}),
      ...(word.id === "ironia" ? { whyItMatters: "Ирония позволяет менять дистанцию между повествователем, героем и читателем. Её действие проверяется в конкретном эпизоде." } : {}),
      ...(word.id === "khandra" ? { whyItMatters: "Слово помогает назвать состояние героя. Литературное описание не следует принимать за медицинский диагноз." } : {}),
      ...(["madame", "monsieur"].includes(word.id) ? { whyItMatters: "Французские обращения входят в рассказ о домашнем воспитании Онегина." } : {}),
      ...(word.id === "eclogue" ? { whyItMatters: "Античные жанры помогают заметить, из каких литературных образцов складывается поэтическая речь." } : {}),
    })),
      { id: "barshchina", term: "Барщина", meaning: "Обязательная работа крепостного крестьянина в хозяйстве помещика.", context: "Глава II, строфа IV. Онегин меняет форму повинности в своём имении.", theme: "byt", unlockedAt: ch(2), source: pushkin(2) },
      { id: "obrok", term: "Оброк", meaning: "Повинность в пользу помещика, выплачиваемая деньгами или продуктами. В романе она противопоставлена барщине.", context: "Глава II, строфа IV. Сопоставьте два слова, чтобы понять смысл перемены.", theme: "byt", unlockedAt: ch(2), source: pushkin(2) },
    ],
    creationStory: [
      { id: "birth-of-novel", title: "Роман, который складывался годами", body: "Начало работы датируется маем 1823 года. В процессе менялись план и состав глав; части публиковались отдельно. История текста помогает понять, почему номер главы в раннем плане не всегда совпадает с привычной нумерацией.", unlockedAt: ch(1), source: { label: "Ю. М. Лотман · Комментарий · хронология работы", url: "https://feb-web.ru/feb/pushkin/critics/lot/lot-472-.htm?cmd=p" } },
      { id: "novel-in-verse", title: "Как форма меняет чтение", body: "В первой строфе рифма и паузы организуют движение от внешнего почтения к скрытому раздражению. Это наблюдение можно проверить на четырнадцати строках в лаборатории строфы ниже.", unlockedAt: ch(1), source: pushkin(1) },
    ],
    eraGuide: oneginContext.map(([id, title, body, chapter]) => ({ id, title, body, unlockedAt: ch(chapter), source: pushkin(chapter) } satisfies EraGuideCard)),
    // These portraits summarize whole character arcs; early chapters retain the factual cast cards.
    psychPortraits: education.psychPortraits.map(portrait => ({ ...portrait, title: `Возможное прочтение · ${portrait.title}`, unlockedAt: ch(8) })),
    compositionStudio: { ...education.compositionStudio, prompts: education.compositionStudio.prompts.map(prompt => prompt.id === "comp-tatiana" ? {
      ...prompt, schoolQuestion: "Как письмо раскрывает Татьяну?", scaffold: ["Сформулируйте наблюдение о голосе героини.", "Выберите две детали уже прочитанного письма.", "Укажите возможное другое объяснение этих деталей.", "Уточните вывод, не приписывая героине знания будущих событий."],
    } : prompt) },
    quiz: schoolOneginQuiz,
  }
}
