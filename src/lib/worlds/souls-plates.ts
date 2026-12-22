const place = (file: string) => `/places/dead-souls/${file}.webp`

/** One picture per scene. Neighbours never share a file. The troika stays closed until the last scene. */
export const soulsPlates: Record<string, { src: string; alt: string }> = {
  arrival: { src: place("town"), alt: "У гостиницы стоят низенький Селифан в тулупе, Чичиков и Петрушка с чемоданом" },
  appearance: { src: place("appearance"), alt: "Чичиков открывает ларчик, в двери стоит низенький Селифан в тулупе" },
  party: { src: place("party"), alt: "Вечер знакомств: Чичиков, губернатор, Манилов, Собакевич и Ноздрев" },
  "manilov-house": { src: place("manilov"), alt: "Гостиная, где за чаем сидят двое собеседников" },
  "manilov-request": { src: place("manilov-talk"), alt: "Хозяин с трубкой слушает осторожную просьбу гостя" },
  "lost-road": { src: place("lost"), alt: "Ночью у ворот Коробочка с фонарём, рядом Чичиков и низенький Селифан" },
  "korobochka-bargain": { src: place("korobochka"), alt: "Ночной двор маленькой усадьбы и хозяйка у освещённой двери" },
  tavern: { src: place("tavern"), alt: "Трактир у дороги, куда входит шумный новый знакомый" },
  checkers: { src: place("nozdrev"), alt: "Шумная комната с собаками, картами и громким хозяином" },
  "sobakevich-house": { src: place("sobakevich"), alt: "Тяжёлый обеденный стол и хозяин напротив осторожного гостя" },
  "sobakevich-bargain": { src: place("sobakevich-talk"), alt: "Хозяин и гость за столом после тяжёлого обеда" },
  "plyushkin-yard": { src: place("plyushkin"), alt: "Запущенный двор, ветхий дом и груда ненужных вещей" },
  "plyushkin-talk": { src: place("plyushkin-room"), alt: "Захламлённая комната, где хозяин говорит с гостем" },
  lists: { src: place("lists"), alt: "Приезжий за столом перечитывает списки при свече" },
  chamber: { src: place("chamber"), alt: "Казённая палата: Чичиков с бумагами и Собакевич рядом" },
  million: { src: place("million"), alt: "Губернский город, где о приезжем уже говорят иначе" },
  ball: { src: place("ball"), alt: "Губернский бал при свечах" },
  "pleasant-lady": { src: place("rumor"), alt: "Две дамы в гостиной за торопливым разговором" },
  "two-ladies": { src: place("ladies"), alt: "Две дамы стоят у окна и шепчутся о новости" },
  officials: { src: place("officials"), alt: "Чиновники собрались над бумагами и не находят спокойного ответа" },
  kopeikin: { src: place("kopeikin"), alt: "Чиновники слушают рассказ человека с табакеркой" },
  departure: { src: place("departure"), alt: "Утро отъезда: бричка ещё не заложена, рядом Селифан и Петрушка" },
  past: { src: place("past"), alt: "Приезжий один в комнате у раскрытого чемодана" },
  troika: { src: place("troika"), alt: "Тройка уходит по открытой осенней дороге" },
}
