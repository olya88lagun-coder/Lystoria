const place = (file: string) => `/places/dead-souls/${file}.webp`
const face = (file: string) => `/portraits/dead-souls/${file}.webp`

/** One picture per chapter. Neighbours never share a file. The troika stays closed until the last chapter. */
export const soulsPlates: Record<number, { src: string; alt: string }> = {
  1: { src: place("town"), alt: "Бричка и приезжий у деревянного губернского города" },
  2: { src: place("manilov"), alt: "Гостиная, где за чаем сидят двое собеседников" },
  3: { src: place("korobochka"), alt: "Ночной двор маленькой усадьбы и хозяйка у освещённой двери" },
  4: { src: place("nozdrev"), alt: "Шумная комната с собаками, картами и громким хозяином" },
  5: { src: place("sobakevich"), alt: "Тяжёлый обеденный стол и хозяин напротив осторожного гостя" },
  6: { src: place("plyushkin"), alt: "Запущенный двор, ветхий дом и груда ненужных вещей" },
  7: { src: place("chamber"), alt: "Казённая палата, где чиновники разбирают бумаги" },
  8: { src: place("ball"), alt: "Губернский бал при свечах" },
  9: { src: place("rumor"), alt: "Две дамы в гостиной за торопливым разговором" },
  10: { src: place("officials"), alt: "Чиновники собрались над бумагами и не находят спокойного ответа" },
  11: { src: place("troika"), alt: "Тройка уходит по открытой осенней дороге" },
}
