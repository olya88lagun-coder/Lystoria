const place = (file: string) => `/places/dead-souls/${file}.webp`

/** One picture per scene. Neighbours never share a file. The troika stays closed until the last scene. */
export const soulsPlates: Record<string, { src: string; alt: string }> = {
  arrival: { src: place("town"), alt: "У гостиницы стоят низенький Селифан в тулупе, Чичиков и Петрушка с чемоданом" },
  appearance: { src: place("appearance"), alt: "Чичиков открывает ларчик, в двери стоит низенький Селифан в тулупе" },
  party: { src: place("party"), alt: "На вечере у губернатора Чичиков кланяется улыбающемуся Манилову. Рядом стоит Собакевич" },
  "manilov-house": { src: place("manilov"), alt: "Гостиная, где за чаем сидят двое собеседников" },
  "manilov-request": { src: place("manilov-talk"), alt: "Хозяин с трубкой слушает осторожную просьбу гостя" },
  "lost-road": { src: place("lost"), alt: "Под дождём Селифан стучит в закрытые ворота. Рядом лает собака" },
  "korobochka-bargain": { src: place("korobochka"), alt: "При свете из окна Коробочка и Чичиков спорят за столом с блинами" },
  tavern: { src: place("tavern"), alt: "В трактире Ноздрёв широко шагает к столу Чичикова" },
  checkers: { src: place("nozdrev"), alt: "Ноздрёв тянется через доску за шашкой. Чичиков возмущённо разводит руками" },
  "sobakevich-house": { src: place("sobakevich"), alt: "Тяжёлый обеденный стол и хозяин напротив осторожного гостя" },
  "sobakevich-bargain": { src: place("sobakevich-talk"), alt: "Хозяин и гость за столом после тяжёлого обеда" },
  "plyushkin-yard": { src: place("plyushkin"), alt: "Запущенный двор, ветхий дом и груда ненужных вещей" },
  "plyushkin-talk": { src: place("plyushkin-room"), alt: "Захламлённая комната, где хозяин говорит с гостем" },
  lists: { src: place("lists"), alt: "Приезжий за столом перечитывает списки при свече" },
  chamber: { src: place("chamber"), alt: "Гражданская палата: Чичиков с бумагами и Собакевич рядом" },
  million: { src: place("million"), alt: "Чичиков идёт по улице. За его спиной горожане переглядываются" },
  ball: { src: place("ball"), alt: "Губернский бал при свечах" },
  "pleasant-lady": { src: place("rumor"), alt: "Две дамы в гостиной за торопливым разговором" },
  "two-ladies": { src: place("ladies"), alt: "Две дамы стоят у окна и шепчутся о новости" },
  officials: { src: place("officials"), alt: "Четверо чиновников склонились над грудой бумаг" },
  kopeikin: { src: place("kopeikin"), alt: "Чиновники слушают рассказ человека с табакеркой" },
  departure: { src: place("departure"), alt: "Перед отъездом Селифан возится у колеса, Петрушка несёт багаж" },
  past: { src: place("past"), alt: "Чичиков сидит у окна рядом с открытым ларчиком и бумагами" },
  troika: { src: place("troika"), alt: "Тройка мчится по дороге среди золотистых полей" },
}
