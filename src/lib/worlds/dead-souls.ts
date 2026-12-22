import type { Bookmark, Character, ConfusionNode, World } from "@/lib/types"
import { soulsChapterLabel, soulsChapters } from "@/lib/souls-chapters"
import { soulsQuiz } from "./souls-quiz"

const ch = (index: number): Bookmark => ({ kind: "chapter", index, label: soulsChapterLabel(index) })
const portrait = (id: string) => `/portraits/dead-souls/${id}.webp`
const image = (id: string) => `/places/dead-souls/${id}.webp`
const character = (id: string, name: string, role: string, index: number): Character => ({
  id, name, role, unlockedAt: ch(index),
  portrait: { imageSrc: portrait(id), description: `Авторская иллюстрация по поэме: ${name}`, accent: "ochre", motif: "cloak" },
})
const topic = (index: number, id: string, title: string, summary: string, discussionQuestion: string): ConfusionNode => ({
  id, title, summary, discussionQuestion, unlockedAt: ch(index),
})

const hints = [
  "Чичиков въезжает в губернский город, осматривается и заводит знакомства. Цель поездки рассказчик пока не называет прямо.",
  "Гость едет за город к Манилову. Приятный дом и странный разговор не сразу складываются в понятную просьбу.",
  "Бричка сбивается с дороги. Чичиков ночует у Коробочки и ведёт с ней трудный торг.",
  "Встреча с Ноздрёвым начинается шумно и заканчивается спешным отъездом.",
  "У Собакевича разговор идёт тяжело и прямо, как торг.",
  "Чичиков видит запущенное хозяйство Плюшкина и странного хозяина.",
  "В городе Чичиков оформляет покупки. Бумага делает сделку видимой для чиновников.",
  "Город обсуждает покупки и принимает Чичикова на балу.",
  "Дамы пересказывают новость о странных покупках, и слух растёт.",
  "Чиновники собираются и ищут объяснение, которое всё время ускользает.",
  "Чичиков уезжает. Рассказчик говорит о его прошлом и о дороге, которая уходит дальше одного города.",
]

export const soulsWorld: World = {
  workId: "dead-souls",
  understandingCheck: { unlockedAt: ch(11), questions: soulsQuiz },
  atmosphere: { imageSrc: image("header"), tint: "#3a2a1c", glow: "rgba(168,122,62,.14)" },
  placeFogSrc: image("header"),
  layerLabels: { town: "Город", road: "Дорога", estates: "Усадьбы" },
  chapterGuides: soulsChapters.map((chapter, i) => ({ index: chapter.index, label: chapter.label, hint: hints[i] })),
  characters: [
    character("chichikov", "Павел Иванович Чичиков", "Приезжий господин средней руки. В городе он любезен, осторожен и внимателен к тому, кто здесь важен.", 1),
    character("manilov", "Манилов", "Помещик, с которым Чичиков знакомится в городе. При первом разговоре он приятен до сладости и легко уходит в мечтание.", 1),
    character("sobakevich", "Михайло Семёнович Собакевич", "Помещик, которого Чичиков тоже встречает в городе. С первого раза он кажется неуклюжим и тяжёлым.", 1),
    character("nozdrev", "Ноздрев", "Знакомый из города, о котором речь заходит уже в первых главах. Близко его манера видна позже, когда встреча перестаёт быть светской.", 1),
    character("korobochka", "Настасья Петровна Коробочка", "Небольшая помещица. Принимает заблудившегося гостя, угощает его и осторожно торгуется.", 3),
    character("plyushkin", "Плюшкин", "Хозяин большого запущенного села. Чичиков сначала не сразу понимает, кто перед ним.", 6),
  ],
  relations: [
    { from: "chichikov", to: "manilov", relation: "Знакомство в городе, затем визит в усадьбу", unlockedAt: ch(2) },
    { from: "chichikov", to: "korobochka", relation: "Ночлег и торг в маленькой усадьбе", unlockedAt: ch(3) },
    { from: "chichikov", to: "nozdrev", relation: "Встреча, игра и спешный отъезд", unlockedAt: ch(4) },
    { from: "chichikov", to: "sobakevich", relation: "Обед и упорный торг", unlockedAt: ch(5) },
    { from: "chichikov", to: "plyushkin", relation: "Визит в запущенную усадьбу", unlockedAt: ch(6) },
    { from: "korobochka", to: "chichikov", relation: "Приезд в город снова связывает хозяйку с покупками гостя", unlockedAt: ch(9) },
  ],
  places: [
    { id: "town", name: "Губернский город", note: "Гостиница, улицы и первые визиты. Художественный вид города NN, не план реального губернского центра.", layer: "town", map: { x: 20, y: 76 }, imageSrc: image("town"), unlockedAt: ch(1) },
    { id: "road", name: "Дорога", note: "Путь между городом и усадьбами. Дорога связывает встречи, но сама по себе ещё не объясняет цель поездки.", layer: "road", map: { x: 46, y: 56 }, imageSrc: image("road"), unlockedAt: ch(2) },
    { id: "manilov", name: "Усадьба Манилова", note: "Дом, куда Чичиков приезжает с первым загородным визитом. Художественная реконструкция приятной гостиной.", layer: "estates", map: { x: 48, y: 40 }, imageSrc: image("manilov"), unlockedAt: ch(2) },
    { id: "korobochka", name: "Усадьба Коробочки", note: "Маленький тёмный двор, куда бричка попадает, сбившись с пути.", layer: "estates", map: { x: 56, y: 34 }, imageSrc: image("korobochka"), unlockedAt: ch(3) },
    { id: "nozdrev", name: "Усадьба Ноздрёва", note: "Шумный дом, из которого гость уезжает в тревоге.", layer: "estates", map: { x: 64, y: 28 }, imageSrc: image("nozdrev"), unlockedAt: ch(4) },
    { id: "sobakevich", name: "Усадьба Собакевича", note: "Крепкий дом и тяжёлый обед. Художественный образ хозяйской основательности.", layer: "estates", map: { x: 72, y: 36 }, imageSrc: image("sobakevich"), unlockedAt: ch(5) },
    { id: "plyushkin", name: "Усадьба Плюшкина", note: "Большое село и двор, где вещи копятся и разрушаются.", layer: "estates", map: { x: 68, y: 18 }, imageSrc: image("plyushkin"), unlockedAt: ch(6) },
    { id: "chamber", name: "Казённая палата", note: "Место, где покупки становятся оформленной бумагой.", layer: "town", map: { x: 28, y: 70 }, imageSrc: image("chamber"), unlockedAt: ch(7) },
    { id: "ball", name: "Губернский бал", note: "Зал, где город принимает Чичикова и где слух уже ходит рядом с любезностью.", layer: "town", map: { x: 14, y: 68 }, imageSrc: image("ball"), unlockedAt: ch(8) },
    { id: "rumor", name: "Гостиная слуха", note: "Дом, где новость пересказывают и дополняют.", layer: "town", map: { x: 24, y: 84 }, imageSrc: image("rumor"), unlockedAt: ch(9) },
    { id: "officials", name: "Собрание чиновников", note: "Комната, где город пытается объяснить тревожную новость.", layer: "town", map: { x: 34, y: 74 }, imageSrc: image("officials"), unlockedAt: ch(10) },
  ],
  timeline: [
    { id: "arrival", label: "Въезд в город и первые знакомства", placeIds: ["town"], characterIds: ["chichikov", "manilov", "sobakevich", "nozdrev"], axis: "town", unlockedAt: ch(1) },
    { id: "manilov", label: "Визит к Манилову", placeIds: ["road", "manilov"], characterIds: ["chichikov", "manilov"], axis: "estates", unlockedAt: ch(2) },
    { id: "korobochka", label: "Ночлег у Коробочки", placeIds: ["road", "korobochka"], characterIds: ["chichikov", "korobochka"], axis: "estates", unlockedAt: ch(3) },
    { id: "nozdrev", label: "Встреча с Ноздрёвым", placeIds: ["nozdrev"], characterIds: ["chichikov", "nozdrev"], axis: "estates", unlockedAt: ch(4) },
    { id: "sobakevich", label: "Обед у Собакевича", placeIds: ["sobakevich"], characterIds: ["chichikov", "sobakevich"], axis: "estates", unlockedAt: ch(5) },
    { id: "plyushkin", label: "Визит к Плюшкину", placeIds: ["plyushkin"], characterIds: ["chichikov", "plyushkin"], axis: "estates", unlockedAt: ch(6) },
    { id: "papers", label: "Оформление покупок", placeIds: ["chamber"], characterIds: ["chichikov", "sobakevich", "plyushkin"], axis: "town", unlockedAt: ch(7) },
    { id: "ball", label: "Бал и городские толки", placeIds: ["ball"], characterIds: ["chichikov"], axis: "town", unlockedAt: ch(8) },
    { id: "rumor", label: "Разговор дам о странных покупках", placeIds: ["rumor"], characterIds: ["chichikov", "korobochka"], axis: "town", unlockedAt: ch(9) },
    { id: "officials", label: "Чиновники ищут объяснение", placeIds: ["officials"], characterIds: ["chichikov"], axis: "town", unlockedAt: ch(10) },
    { id: "departure", label: "Отъезд из города", placeIds: ["road"], characterIds: ["chichikov"], axis: "road", unlockedAt: ch(11) },
  ],
  confusionNodes: [
    topic(1, "arrival", "Что город успевает решить о приезжем?", "Чичиков въезжает тихо и сам осматривает город. Знакомства идут легко, а рассказчик ещё не называет цель поездки прямо.", "Какая деталь первой главы сильнее говорит о госте: его вид или то, как он расспрашивает других?"),
    topic(2, "manilov", "Почему приятность Манилова трудно принять за ясный характер?", "Манилов любезен, улыбчив и легко уходит от дела к мечте. Странная просьба гостя надолго остаётся для него непонятной.", "Где хозяин слушает гостя, а где уже занят собственным приятным чувством?"),
    topic(3, "korobochka", "Чем торг Коробочки отличается от согласия Манилова?", "Хозяйка угощает гостя и одновременно боится продешевить. Её недоверие смешно и вместе с тем упрямо.", "Какой вопрос Коробочки показывает, что она думает о своей выгоде, а не о красивом разговоре?"),
    topic(4, "nozdrev", "Почему у Ноздрёва шутка быстро становится угрозой?", "Ноздрёв хвастает, играет и не держит границу чужого спокойствия. Чичиков уезжает, не доведя разговор до нужного конца.", "В какой момент гость уже не может оставаться только вежливым слушателем?"),
    topic(5, "sobakevich", "Что говорит о Собакевиче его манера хвалить и бранить?", "Собакевич тяжёл в доме, в еде и в торге. Его оценки людей звучат как хозяйский расчёт.", "Чья речь здесь прямее: гостя или хозяина?"),
    topic(6, "plyushkin", "Как рассказчик показывает запустение усадьбы?", "Двор полон вещей и разрухи. Хозяин сначала кажется Чичикову не тем, кем оказывается. Рассказчик вспоминает живой детский взгляд и рядом показывает нынешнее запустение.", "Какая деталь двора сильнее меняет первое впечатление о хозяине?"),
    topic(7, "papers", "Зачем в палате вдруг оживают имена из списков?", "Сделка становится бумагой. Рассказчик на минуту обращается к людям из списков, и сухой перечень перестаёт быть только перечнем.", "Что эта пауза рассказчика добавляет к уже увиденным покупкам?"),
    topic(8, "ball", "Почему успех Чичикова на балу ещё не равен правде о нём?", "Город любит гостя тем охотнее, чем громче слух о его покупках. Любезность и догадка здесь ещё не разделены.", "Что город знает о Чичикове, а что только предполагает?"),
    topic(9, "rumor", "Как слух меняет уже известные события?", "Дамы пересказывают приезд Коробочки. Новость растёт в чужих словах, и проверить её становится труднее.", "Где в пересказе наблюдение, а где догадка?"),
    topic(10, "officials", "Почему собрание чиновников не даёт одного ответа?", "Страх, бумаги и чужие истории смешиваются. Рассказ почтмейстера уводит разговор ещё дальше.", "Какая версия держится на факте, а какая только на тревоге?"),
    topic(11, "departure", "Почему финал уходит от биографии к дороге?", "Чичиков покидает город. Рассказчик говорит о его прошлом, а затем оставляет вопрос о пути, на который книга не даёт короткого ответа.", "Что в последней главе относится к герою, а что уже к самой дороге?"),
  ],
}
