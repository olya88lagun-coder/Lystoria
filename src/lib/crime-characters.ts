// Public reading notes only. Keep world payloads, the quiz and later plot out of this module.
// Numbers follow crimeChapters and ilibrary.ru/text/69. The first trace of a name can be
// much earlier than a recognisable encounter. A named episode isn't always the first scene.
type Portrait = {
  id: string
  name: string
  names: string
  first: number
  firstLabel: string
  sketch: string
  encounter?: [number, string]
  note?: [number, string]
}

export const crimePortraits: Portrait[] = [
  {
    id: "raskolnikov", name: "Родион Романович Раскольников", names: "Родя · Родион Романыч",
    first: 1, firstLabel: "Выходит из каморки",
    sketch: "Бывший студент. Даже на пустой лестнице боится встретить хозяйку, которой задолжал за жильё. От ворот до дома процентщицы он насчитал 730 шагов.",
    note: [3, "В письме матери он Родя. Сравните это обращение с тем, как сухо он сам называет свою фамилию у двери Алёны Ивановны."],
  },
  {
    id: "sonya", name: "Софья Семёновна Мармеладова", names: "Соня · Сонечка",
    first: 2, firstLabel: "В рассказе отца", encounter: [14, "У порога комнаты"],
    sketch: "Дочь Мармеладова от первого брака. О том, как она отдаёт семье заработанные деньги, мы сначала слышим от отца. Сама Соня в его рассказе почти не говорит.",
    note: [18, "В каморке Раскольникова Соня поначалу не решается сесть. Обратите внимание, как Родион представляет её матери и сестре."],
  },
  {
    id: "razumikhin", name: "Дмитрий Прокофьевич Разумихин", names: "Дмитрий Прокофьич",
    first: 4, firstLabel: "Родион вспоминает", encounter: [9, "Встреча с другом"],
    sketch: "Университетский товарищ Родиона. Зимой он однажды обходился без отопления и уверял, что в холоде лучше спится. Всегда умеет раздобыть работу.",
    note: [10, "Уже предложив другу часть перевода, Дмитрий берётся за его повседневные дела. В разговоре с посыльным сам называет себя Вразумихиным."],
  },
  {
    id: "dunya", name: "Авдотья Романовна Раскольникова", names: "Дуня · Дунечка",
    first: 3, firstLabel: "В письме матери", encounter: [14, "У брата в Петербурге"],
    sketch: "Сестра Родиона. Служила гувернанткой у Свидригайловых. Из ста рублей, которые взяла вперёд, шестьдесят предназначались брату.",
    note: [16, "Когда Лужин ставит условие о встрече, Дуня решает, что хочет выслушать обе стороны."],
  },
  {
    id: "pulcheria", name: "Пульхерия Александровна Раскольникова", names: "Мать Родиона и Дуни",
    first: 3, firstLabel: "Пишет сыну", encounter: [14, "В каморке Родиона"],
    sketch: "Живёт на небольшую пенсию и старается выкроить деньги для сына. В одном письме успевает и поделиться тревогами, и несколько раз обнадёжить Родю.",
  },
  {
    id: "nastasya", name: "Настасья", names: "Кухарка квартирной хозяйки",
    first: 3, firstLabel: "Будит Родиона",
    sketch: "Приносит чай и письмо. Раскольников говорит, что у него есть работа. Узнав, что работа эта состоит в размышлениях, Настасья беззвучно хохочет.",
  },
  {
    id: "marmeladov", name: "Семён Захарович Мармеладов", names: "Семён Захарыч",
    first: 2, firstLabel: "В распивочной",
    sketch: "Титулярный советник, отец Сони. Выбирает в собеседники незнакомого студента и рассказывает о семье так торжественно, словно держит речь перед целым залом.",
  },
  {
    id: "katerina", name: "Катерина Ивановна Мармеладова", names: "Мачеха Сони",
    first: 2, firstLabel: "В рассказе мужа и дома",
    sketch: "Жена Мармеладова. У неё трое детей от первого брака. Мармеладов с гордостью вспоминает, как при выпуске из института она танцевала с шалью перед губернатором.",
  },
  {
    id: "alyona", name: "Алёна Ивановна", names: "Процентщица",
    first: 1, firstLabel: "Принимает заклад",
    sketch: "Даёт деньги под залог вещей. Пока Родион объясняет, что часы достались ему от отца, Алёна Ивановна уже считает, сколько вычесть за проценты.",
  },
  {
    id: "lizaveta", name: "Лизавета Ивановна", names: "Лизавета",
    first: 1, firstLabel: "Первая мысль о ней", encounter: [5, "На Сенной площади"],
    sketch: "Увидев, до чего чисто в квартире процентщицы, Раскольников сразу думает о Лизавете.",
    note: [5, "Лизавета младше Алёны Ивановны. На Сенной её уговаривают самой решить, когда прийти, без разрешения сестры."],
  },
  {
    id: "luzhin", name: "Пётр Петрович Лужин", names: "Жених Дуни",
    first: 3, firstLabel: "В письме матери", encounter: [12, "Визит к Родиону"],
    sketch: "Надворный советник. Пульхерия Александровна хвалит его деловитость. Уже на следующий день после знакомства за кофе он письменно просит руки Дуни и торопит с ответом.",
    note: [12, "Присмотритесь к сиреневым перчаткам Лужина. Он несёт их в руках, словно приглашая окружающих оценить обновку."],
  },
  {
    id: "porfiry", name: "Порфирий Петрович", names: "Пристав следственных дел",
    first: 11, firstLabel: "В речи Разумихина", encounter: [19, "Беседа с Родионом"],
    sketch: "Следователь и дальний родственник Разумихина. Впервые его имя звучит в разговоре о том, кого ждут на новоселье.",
    note: [19, "К Порфирию приходят узнать о заложенных вещах. Попробуйте уловить момент, когда разговор переходит к статье Родиона."],
  },
  {
    id: "svidrigailov", name: "Аркадий Иванович Свидригайлов", names: "Муж Марфы Петровны",
    first: 3, firstLabel: "В письме матери", encounter: [20, "Называет себя Родиону"],
    sketch: "Помещик, в доме которого работала Дуня. В письме к сыну Пульхерия Александровна рассказывает, почему дочери пришлось оттуда уехать.",
    note: [20, "В части III, главе 4 за Соней идёт незнакомый господин с тростью. Теперь можно сопоставить его портрет с обликом гостя в каморке."],
  },
  {
    id: "lebezyatnikov", name: "Андрей Семёнович Лебезятников", names: "Андрей Семёныч",
    first: 2, firstLabel: "В речи Мармеладова", encounter: [27, "В споре с Лужиным"],
    sketch: "Сосед Мармеладовых. Уже в распивочной Мармеладов пересказывает его рассуждения о том, какое место в обществе занимает сострадание.",
    note: [27, "В споре с Лужиным Лебезятников горячо защищает свои представления о том, как люди могли бы жить вместе."],
  },
  {
    id: "nikolai", name: "Николай Дементьев", names: "Миколай · Миколка · маляр",
    first: 11, firstLabel: "Назван по имени", encounter: [26, "В кабинете Порфирия"],
    sketch: "Красит квартиру вместе с Митреем. Разумихин подробно разбирает историю футляра с серьгами. Миколка из детского сна Родиона и этот маляр — разные люди.",
  },
]

type Tie = [from: string, to: string, chapter: number, forward: string, reverse: string]

// Each connection is stored once. Both directions open together.
export const crimeTies: Tie[] = [
  ["raskolnikov", "dunya", 3, "Сестра", "Брат"],
  ["raskolnikov", "pulcheria", 3, "Мать", "Сын"],
  ["dunya", "pulcheria", 3, "Мать", "Дочь"],
  ["raskolnikov", "razumikhin", 4, "Друг по университету", "Друг по университету"],
  ["raskolnikov", "alyona", 1, "Принимает часы", "Закладывает часы"],
  ["raskolnikov", "nastasya", 3, "Приносит письмо", "Получает письмо"],
  ["raskolnikov", "marmeladov", 2, "Собеседник в распивочной", "Провожает домой"],
  ["sonya", "marmeladov", 2, "Отец", "Дочь"],
  ["sonya", "katerina", 2, "Мачеха", "Падчерица"],
  ["marmeladov", "katerina", 2, "Жена", "Муж"],
  ["alyona", "lizaveta", 5, "Младшая сестра", "Старшая сестра"],
  ["dunya", "luzhin", 3, "Жених в начале романа", "Невеста в начале романа"],
  ["dunya", "svidrigailov", 3, "Хозяин дома, где служила Дуня", "Служила гувернанткой"],
  ["porfiry", "razumikhin", 11, "Дальний родственник", "Дальний родственник"],
  ["luzhin", "lebezyatnikov", 12, "У него остановился Лужин", "Живёт у Лебезятникова"],
  ["lebezyatnikov", "marmeladov", 2, "Сосед", "Сосед"],
  ["nikolai", "porfiry", 26, "Ведёт следствие", "Входит к Порфирию"],
  ["raskolnikov", "sonya", 18, "Приходит с приглашением", "Принимает гостью"],
  ["raskolnikov", "porfiry", 19, "Расспрашивает о статье", "Автор статьи"],
]

const normalize = (text: string) => text.toLowerCase().replace(/ё/g, "е").replace(/[^а-я0-9a-z]+/g, " ").trim()

export function findPortraits(query: string, chapter: number) {
  const search = normalize(query)
  if (query.trim() && !search) return []
  const words = search.split(" ").sort((a, b) => b.length - a.length)
  return crimePortraits.filter(person => {
    if (chapter && person.first > chapter) return false
    const extra = person.id === "razumikhin" && (!chapter || chapter >= 10) ? " Вразумихин" : ""
    // Match the longest prefix first. "Пётр Петрович" needs two different words.
    const parts = normalize(person.name + " " + person.names + extra).split(" ")
    return words.every(word => {
      const match = parts.findIndex(part => part.startsWith(word))
      if (match < 0) return false
      parts.splice(match, 1)
      return true
    })
  })
}

export function tiesFor(id: string, chapter: number) {
  return crimeTies.flatMap(([from, to, since, forward, reverse]) => {
    if ((chapter && chapter < since) || (id !== from && id !== to)) return []
    const person = crimePortraits.find(p => p.id === (id === from ? to : from))
    return person ? [{ person, role: id === from ? forward : reverse }] : []
  })
}
