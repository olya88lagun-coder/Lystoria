"use client"

import { interstellarClocks } from "@/lib/interstellar-content"

export function InterstellarTimeMap({ selected, onSelect, onReview }: {
  selected: string
  onSelect: (point: typeof interstellarClocks[number]) => void
  onReview: (topicId: string) => void
}) {
  const point = interstellarClocks.find(item => item.id === selected) ?? interstellarClocks[0]
  return <section className="interstellar-time-map" aria-labelledby="time-map-title">
    <p className="film-eyebrow">Семь моментов разлуки</p>
    <h2 id="time-map-title">Сколько времени прошло для каждого?</h2>
    <p className="film-section-lead">Выберите эпизод и сравните, что успело произойти у Купера и у тех, с кем он расстался.</p>
    <ol className="interstellar-time-points" aria-label="Моменты фильма">
      {interstellarClocks.map((item, index) => <li key={item.id}>
        <button type="button" aria-pressed={item.id === point.id} aria-controls="time-map-detail" onClick={() => onSelect(item)}>
          <span aria-hidden="true">{index + 1}</span>{item.label}
        </button>
      </li>)}
    </ol>
    <div id="time-map-detail" className="interstellar-time-detail" aria-live="polite">
      <h3>{point.label}</h3>
      <dl>
        <div><dt>Купер</dt><dd>{point.cooper}</dd></div>
        <div><dt>{point.other}</dt><dd>{point.earth}</dd></div>
      </dl>
      <p>{point.meaning}</p>
      <button type="button" className="master-secondary" onClick={() => onReview(point.topicId)}>Открыть разбор сцены</button>
    </div>
  </section>
}
