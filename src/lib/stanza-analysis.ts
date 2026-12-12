/** Editorial scansion of chapter I, stanza I. Strong metrical slots are not lexical stresses. */
export const stanzaRhymes = "AbAbCCddEffEgg"
export const stanzaStress = [
  [2, 4, 6, 8], [2, 4, 8], [4, 6, 8], [2, 4, 8],
  [2, 4, 6, 8], [2, 4, 6, 8], [2, 4, 6, 8], [4, 6, 8],
  [2, 4, 8], [4, 8], [2, 4, 8], [2, 6, 8], [2, 4, 8], [2, 4, 6, 8],
]
export const stanzaTurns = [
  { from: 0, to: 3, label: "Похвала с оговоркой", note: "Почтительная формула сразу осложняется двусмысленностью: уважение оказывается вынужденным." },
  { from: 4, to: 7, label: "От похвалы к скуке", note: "Союз «но» меняет направление речи. За примером для других обнаруживается раздражение говорящего." },
  { from: 8, to: 11, label: "Каталог забот", note: "Восклицание обрамляет перечисление обязанностей. Их подробность делает роль заботливого родственника ощутимой." },
  { from: 12, to: 13, label: "Внутренняя реплика", note: "Двоеточие открывает скрытую мысль. Финальная строка резко переосмысляет внешнюю почтительность." },
]
const escapeXml = (value: string) => value.replace(/[<>&"']/g, char => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[char]!)

/** Standalone vector export: no remote fonts, scripts, images, or private notes. */
export function stanzaSvg(lines: string[], view: "rhyme" | "meter" | "thought", selected = 0) {
  const labels = { rhyme: "Рифмы · AbAb CCdd EffE gg", meter: "Ритм · четырёхстопный ямб", thought: "Ход мысли · четыре поворота" }
  const colors = ["#805634", "#4a6878", "#736079", "#4c6b52"]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1150" viewBox="0 0 1200 1150" role="img" aria-labelledby="title desc"><title id="title">Евгений Онегин — первая строфа</title><desc id="desc">${labels[view]}. Выбрана строка ${selected + 1}. Редакционная схема чтения.</desc><rect width="1200" height="1150" fill="#f5eedf"/><g font-family="Georgia, serif" fill="#101626"><text x="64" y="80" font-size="36">Евгений Онегин · I, I</text><text x="64" y="126" font-size="24">${labels[view]}</text>${lines.map((line, index) => {
    const turn = stanzaTurns.findIndex(turn => index >= turn.from && index <= turn.to)
    const y = 190 + index * 49
    let syllable = 0
    const text = view !== "meter" ? escapeXml(line) : Array.from(line).map(letter => {
      if (!/[аеёиоуыэюя]/i.test(letter)) return escapeXml(letter)
      syllable++
      return `<tspan${stanzaStress[index]?.includes(syllable) ? ' font-weight="bold"' : ""}${syllable <= 8 && syllable % 2 === 0 ? ' text-decoration="underline"' : ""}>${escapeXml(letter)}</tspan>`
    }).join("")
    return `${index === selected ? `<rect x="104" y="${y - 31}" width="930" height="42" fill="#e6d7b1"/>` : ""}<text x="64" y="${y}" font-size="18" fill="#655b4b">${index + 1}</text><text x="112" y="${y}" font-size="29"${view === "thought" ? ` fill="${colors[turn]}"` : ""}>${text}</text>${view === "rhyme" ? `<text x="1010" y="${y}" font-size="28">${stanzaRhymes[index]}</text>` : ""}`
  }).join("")}<text x="64" y="940" font-size="20">${view === "meter" ? "Подчёркивание: сильное место. Жирный: обычное словесное ударение." : view === "thought" ? "1–4: похвала · 5–8: скука · 9–12: заботы · 13–14: скрытая мысль" : "Заглавная буква: женское окончание. Строчная: мужское."}</text><text x="64" y="980" font-size="20">Схема допускает смысловые ударения при чтении вслух.</text><text x="64" y="1040" font-size="18">А. С. Пушкин · глава I, строфа I · Русская виртуальная библиотека</text><text x="64" y="1075" font-size="16">https://rvb.ru/pushkin/01text/04onegin/01onegin/0836-01.htm</text></g></svg>`
}
