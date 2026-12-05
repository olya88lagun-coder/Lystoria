"use client"

import { useState } from 'react'
import { interstellarClocks } from '@/lib/interstellar-content'

export function InterstellarTimeMap() {
  const [selected,setSelected]=useState('miller')
  const point=interstellarClocks.find(p=>p.id===selected)!
  return <section className="interstellar-time-map" aria-labelledby="time-map-title">
    <p className="film-eyebrow">Связь событий · весь фильм</p>
    <h2 id="time-map-title">Один путь — разное прожитое время</h2>
    <p className="film-section-lead">Выберите опорный момент и сравните две стороны разлуки. Расстояния между пунктами не обозначают годы или длительность сцен.</p>
    <ol className="interstellar-time-points" aria-label="Опорные моменты истории">{interstellarClocks.map((p,i)=><li key={p.id}><button type="button" aria-pressed={p.id===selected} aria-controls="time-map-detail" onClick={()=>setSelected(p.id)}><span aria-hidden="true">{i+1}</span>{p.label}</button></li>)}</ol>
    <div id="time-map-detail" className="interstellar-time-detail" aria-live="polite"><h3>{point.label}</h3><dl><div><dt>Со стороны Купера</dt><dd>{point.cooper}</dd></div><div><dt>На Земле и у ожидающих</dt><dd>{point.earth}</dd></div></dl><p>{point.meaning}</p></div>
    <p className="master-small">Сравнение относится к показанным эпизодам. Здесь нет калькулятора возраста: спячка, движение и разные участки маршрута не сводятся к одному множителю.</p>
  </section>
}
