"use client"

import { useState } from "react"
import { BookOpen, ExternalLink, Search } from "lucide-react"
import type { ClassicEducation } from "@/lib/classic-education"
import type { TimelineEvent } from "@/lib/types"
import { TatianaLetter } from "./tatiana-letter"
import { WorkMotiveCards } from "./work-motive-cards"

import { SchoolStanzaLab } from "./school-stanza-lab"
import { SchoolSceneGallery } from "./school-scene-gallery"
import { SchoolParallels } from "./school-parallels"

type StudyTab = "words" | "form" | "context" | "parallels" | "scenes" | "voices"

export function SchoolStudy({ workId, education, timeline, onSave }: {
  workId: string; education: ClassicEducation; timeline: TimelineEvent[]; onSave: (text: string) => void
}) {
  const onegin = workId === "eugene-onegin"
  const [tab, setTab] = useState<StudyTab>("words")
  const [query, setQuery] = useState("")
  const [wordLimit, setWordLimit] = useState(12)
  const [layer, setLayer] = useState("moscow")
  const [position, setPosition] = useState("")
  const [saved, setSaved] = useState(false)
  const lab = education.study
  const tabs: { id: StudyTab; label: string }[] = [{ id: "words", label: "Словарь" }, { id: "form", label: onegin ? "Строфа" : "Время романа" }, { id: "context", label: "Эпоха" }, { id: "parallels", label: "Параллели" }, { id: "scenes", label: "Сцены" }, { id: "voices", label: "Трактовки" }]
  const normalize = (text: string) => text.toLocaleLowerCase("ru").replace(/ё/g, "е")
  const words = education.glossary.filter(word => normalize([word.term, word.meaning, word.context].join(" ")).includes(normalize(query)))
  const scenes = lab?.scenes ?? []
  function save(text: string) { onSave(text); setSaved(true) }
  return <section className="school-study" id="school-study" aria-labelledby="school-study-title">
    <div className="school-section-heading"><div><p className="school-eyebrow">Ближе к тексту</p><h2 id="school-study-title">Мастерская чтения</h2></div><BookOpen size={26} aria-hidden="true" /></div>
    <p className="school-study-lead">Детали, которые помогают увидеть больше. Все материалы — до вашей закладки.</p>
    <div className="school-study-tabs" aria-label="Инструменты чтения">{tabs.map(item => <button key={item.id} aria-pressed={tab === item.id} onClick={() => { setTab(item.id); setSaved(false) }}>{item.label}</button>)}</div>
    <div className="school-study-content" key={tab}>
      {tab === "words" && <><label className="school-search"><Search size={18} aria-hidden="true" /><input value={query} onChange={event => { setQuery(event.target.value); setWordLimit(12) }} placeholder="Найти слово или его смысл" aria-label="Поиск в словаре" /><span>{words.length}</span></label>{words.length ? <dl className="school-dictionary">{words.slice(0, wordLimit).map(word => <div key={word.id}><dt>{word.term}</dt><dd><p>{word.meaning}</p>{word.context && <small>{word.context}</small>}{word.whyItMatters && <details><summary>Почему это важно</summary><p>{word.whyItMatters}</p></details>}</dd></div>)}</dl> : <StudyEmpty text={query ? "Такого слова пока нет. Попробуйте часть слова или другое объяснение." : "Слова появятся после первой прочитанной главы."} />}{words.length > wordLimit && <button className="master-secondary school-more" onClick={() => setWordLimit(limit => limit + 12)}>Ещё {Math.min(12, words.length - wordLimit)} слов · показано {wordLimit} из {words.length}</button>}</>}
      {tab === "form" && (onegin ? education.stanzaLesson ? <SchoolStanzaLab lesson={education.stanzaLesson} /> : <StudyEmpty text="Разбор строфы откроется после первой главы." /> : <div className="school-time"><h3>Одна книга, разные времена</h3><p>Переключайте линии, чтобы увидеть порядок рассказа. События показаны по главам, а не по придуманным точным датам.</p><div className="school-time-switch">{[{ id: "moscow", label: "Москва" }, { id: "pilate", label: "Ершалаим" }, { id: "between", label: "Между мирами" }].map(item => <button key={item.id} aria-pressed={layer === item.id} onClick={() => setLayer(item.id)}>{item.label}</button>)}</div><ol className="school-time-line">{timeline.filter(event => (event.axis ?? "moscow") === layer).map(event => <li key={event.id}><span>{event.unlockedAt.label}</span><p>{event.label}</p></li>)}</ol>{!timeline.some(event => (event.axis ?? "moscow") === layer) && <StudyEmpty text="На вашей закладке в этой линии ещё нет открытых событий." />}</div>)}
      {tab === "context" && <div className="school-context">{[...education.creationStory, ...education.eraGuide].map(item => <article key={item.id}><p className="school-eyebrow">{item.unlockedAt?.label ?? "После чтения"}</p><h3>{item.title}</h3><p>{item.body}</p>{item.source && <a className="school-lab-source" href={item.source.url} target="_blank" rel="noreferrer">{item.source.label}<ExternalLink size={13} aria-hidden="true" /></a>}</article>)}{!education.creationStory.length && !education.eraGuide.length && <StudyEmpty text="Контекст откроется по мере чтения." />}</div>}
      {tab === "parallels" && <><SchoolParallels parallels={lab?.parallels ?? []} />{education.letterArtifact && <TatianaLetter artifact={education.letterArtifact} />}</>}
      {tab === "scenes" && <><SchoolSceneGallery key={scenes.map(scene => scene.id).join("|")} scenes={scenes} />{education.motiveScenes?.length ? <WorkMotiveCards scenes={education.motiveScenes} onSaveThought={onSave} /> : null}</>}
      {tab === "voices" && <>{lab?.debates.map(debate => <article className="school-debate" key={debate.id}><p className="school-eyebrow">{debate.positions.some(item => item.attribution) ? "Исследовательские прочтения · краткий пересказ" : "Редакционные гипотезы · не цитаты критиков"}</p><h3>{debate.question}</h3><div>{debate.positions.map(item => <section key={item.label}><h4>{item.label}</h4><p>{item.argument}</p>{item.attribution && <a href={item.attribution.url} target="_blank" rel="noreferrer">{item.attribution.label}<ExternalLink size={13} aria-hidden="true" /></a>}</section>)}</div><p className="school-reader-question">{debate.prompt}</p><a href={debate.source.url} target="_blank" rel="noreferrer">Проверить по тексту <ExternalLink size={13} aria-hidden="true" /></a></article>)}{!lab?.debates.length ? <StudyEmpty text="Разные прочтения появятся после соответствующих глав." /> : <label className="school-position">Моя позиция<textarea value={position} onChange={event => { setPosition(event.target.value); setSaved(false) }} rows={4} placeholder="С чем вы согласны? Какую деталь приведёте в доказательство?" /><button className="master-primary" disabled={!position.trim()} onClick={() => save(`Моё прочтение\n${position.trim()}`)}>Сохранить мысль в записи</button>{saved && <span role="status">Мысль добавлена в «Мои записи».</span>}</label>}</>}
    </div>
    <SchoolSources onegin={onegin} />
  </section>
}

function StudyEmpty({ text }: { text: string }) { return <p className="school-empty" role="status"><BookOpen size={23} aria-hidden="true" />{text}</p> }

export function SchoolSources({ onegin }: { onegin: boolean }) {
  return <details className="school-sources"><summary>Текст, источники и границы разбора</summary><p>Основа — {onegin ? "восемь глав романа Пушкина. Отрывки путешествия и незавершённая десятая глава не входят в путь из восьми глав." : "две части романа Булгакова и эпилог. Нумерация глав сквозная."} Сверяйте цитаты со своим изданием. Наблюдения и редакционные гипотезы обозначены отдельно; личное прочтение не оценивается.</p><a href={onegin ? "https://rvb.ru/pushkin/01text/04onegin/01onegin/0836.htm" : "https://m-bulgakov.ru/sochineniya/master-i-margarita-okonchatelnaya-redakciya"} target="_blank" rel="noreferrer">{onegin ? "Текст и оглавление · Русская виртуальная библиотека" : "Текст и оглавление · Михаил Булгаков"}<ExternalLink size={14} aria-hidden="true" /></a><p>Иллюстрации — художественные образы. Они не заменяют историческую карту или текст произведения.</p></details>
}
