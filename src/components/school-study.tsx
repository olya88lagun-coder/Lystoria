"use client"

import { readingEdition, readingUnitLabel } from "@/lib/reading-editions"
import { useState } from "react"
import { BookOpen, ExternalLink, Search } from "lucide-react"
import type { ClassicEducation } from "@/lib/classic-education"
import type { Character, Place, TimelineEvent } from "@/lib/types"
import { TatianaLetter } from "./tatiana-letter"
import { WorkMotiveCards } from "./work-motive-cards"

import { SchoolStanzaLab } from "./school-stanza-lab"
import { SchoolSceneGallery } from "./school-scene-gallery"
import { SchoolParallels } from "./school-parallels"
import { SchoolReadingPosition } from "./school-reading-position"
import { CharacterPortraitImage } from "./character-portrait"
import { SchoolIllustration } from "./school-illustration"
import { portraitColors } from "@/lib/portraits"

type StudyTab = "words" | "form" | "context" | "parallels" | "scenes" | "voices" | "psych" | "text"
type ReadingTool = Exclude<StudyTab, "scenes" | "voices" | "psych" | "text">

export function SchoolStudy({ workId, education, timeline, onSave, characters = [], places = [], initialTool }: {
  workId: string; education: ClassicEducation; timeline: TimelineEvent[]; onSave: (text: string) => void
  characters?: Character[]; places?: Place[]
  initialTool?: "scenes" | "context" | "voices" | "words" | "form" | "parallels"
}) {
  const onegin = workId === "eugene-onegin"
  const master = workId === "master-and-margarita"
  const crime = workId === "crime-and-punishment"
  const anna = workId === "anna-karenina"
  const guided = onegin || master || crime
  const directTool = initialTool && initialTool !== "voices" && initialTool !== "scenes" ? initialTool : undefined
  const [tab, setTab] = useState<StudyTab>(onegin && directTool ? "text" : initialTool ?? (guided ? "scenes" : "words"))
  const [readingTool, setReadingTool] = useState<ReadingTool>(directTool ?? "words")
  const [query, setQuery] = useState("")
  const [wordLimit, setWordLimit] = useState(12)
  const [layer, setLayer] = useState("moscow")
  const lab = education.study
  const tabs: { id: StudyTab; label: string }[] = onegin
    ? [{ id: "scenes", label: "Ключевые сцены" }, { id: "text", label: "Текст и эпоха" }, { id: "voices", label: "Разные прочтения" }]
    : [{ id: "words", label: "Словарь" }, { id: "form", label: master ? "Время романа" : crime ? "Порядок событий" : "Ход романа" }, { id: "context", label: guided ? "Эпоха и быт" : "Эпоха" }, { id: "parallels", label: "Параллели" }, { id: "scenes", label: guided ? "Ключевые сцены" : "Сцены" }, { id: "voices", label: guided ? "Разные прочтения" : "Трактовки" }]
  if (anna) tabs.push({ id: "psych", label: "Психологические портреты" })
  const activeTab = tab === "text" ? readingTool : tab
  const normalize = (text: string) => text.toLocaleLowerCase("ru").replace(/ё/g, "е")
  const words = education.glossary.filter(word => normalize([word.term, word.meaning, word.context].join(" ")).includes(normalize(query)))
  const scenes = lab?.scenes ?? []
  const debates = lab?.debates ?? []
  const [activeDebateId, setActiveDebateId] = useState("")
  const activeDebate = debates.find(debate => debate.id === activeDebateId) ?? debates[0]
  return <section className="school-study" id="school-study" aria-labelledby="school-study-title">
    {master && initialTool ? <h2 id="school-study-title">{tabs.find(t => t.id === tab)?.label}</h2> : <>
    <div className="school-section-heading"><div><p className="school-eyebrow">Ближе к тексту</p><h2 id="school-study-title">{guided ? "Исследовать роман" : "Мастерская чтения"}</h2></div><BookOpen size={26} aria-hidden="true" /></div>
    <p className="school-study-lead">{onegin ? "Выберите сцену, слово, эпоху или прочтение. Короткий разбор ведёт к более глубоким деталям." : guided ? "Начните со сцены или выберите другой инструмент. Каждый раздел помогает посмотреть на роман с новой стороны." : "Детали, которые помогают увидеть больше. Все материалы — до вашей закладки."}</p>
    <div className="school-study-tabs" role="group" aria-label={onegin ? "Что вы хотите исследовать?" : "Инструменты чтения"}>{tabs.map(item => <button key={item.id} aria-pressed={tab === item.id} onClick={() => { setTab(item.id) }}>{item.label}</button>)}</div>
    </>}
    {onegin && tab === "text" && <div className="school-study-tools" role="group" aria-label="Инструменты для чтения">{[{ id: "words", label: "Слова эпохи" }, { id: "form", label: "Строфа: рифма и ритм" }, { id: "context", label: "Как жили тогда" }, { id: "parallels", label: "Письмо и параллели" }].map(item => <button key={item.id} aria-pressed={readingTool === item.id} onClick={() => setReadingTool(item.id as ReadingTool)}>{item.label}</button>)}</div>}
    <div className="school-study-content" key={activeTab}>
      {activeTab === "words" && <><p className="school-tool-explainer">Короткие подсказки к словам и выражениям, которые сегодня звучат иначе. Начните с любого термина — длинные пояснения спрятаны внутри карточки.</p><label className="school-search"><Search size={18} aria-hidden="true" /><input type="search" name="dictionary-query" autoComplete="off" value={query} onChange={event => { setQuery(event.target.value); setWordLimit(12) }} placeholder="Найти слово или его смысл" aria-label="Поиск в словаре" /><span role="status" aria-live="polite"><span className="sr-only">Найдено слов: </span>{words.length}</span></label>{words.length ? <dl className="school-dictionary">{words.slice(0, wordLimit).map(word => <div key={word.id}><dt>{word.term}</dt><dd><p>{word.meaning}</p>{word.context && <small>{word.context}</small>}{word.source && <a className="school-lab-source" href={word.source.url} target="_blank" rel="noreferrer">Найти в романе<ExternalLink size={13} aria-hidden="true" /></a>}{word.whyItMatters && <details><summary>Зачем это знать</summary><p>{word.whyItMatters}</p></details>}</dd></div>)}</dl> : <StudyEmpty text={query ? "Такого слова пока нет. Попробуйте часть слова или другое объяснение." : "Слова появятся после первой прочитанной главы."} />}{words.length > wordLimit && <button className="master-secondary school-more" onClick={() => setWordLimit(limit => limit + 12)}>Ещё {Math.min(12, words.length - wordLimit)} слов · показано {wordLimit} из {words.length}</button>}</>}
      {activeTab === "form" && (onegin
        ? (education.stanzaLesson ? <SchoolStanzaLab lesson={education.stanzaLesson} /> : <StudyEmpty text="Разбор строфы откроется после первой главы." />)
        : <div className="school-time">
          <h3>{master ? "Одна книга, разные времена" : "Путь событий и разговоров"}</h3>
          <p>{master ? "Переключайте линии, чтобы увидеть порядок рассказа." : "Проследите, как события соотносятся с разговорами о них."} События показаны по главам, а не по придуманным точным датам.</p>
          {master && <div className="school-time-switch">{[{ id: "moscow", label: "Москва" }, { id: "pilate", label: "Ершалаим" }, { id: "between", label: "Между мирами" }].map(item => <button key={item.id} aria-pressed={layer === item.id} onClick={() => setLayer(item.id)}>{item.label}</button>)}</div>}
          <ol className="school-time-line">{timeline.filter(event => !master || (event.axis ?? "moscow") === layer).map(event => <li key={event.id}><span>{event.unlockedAt.kind === "chapter" ? readingUnitLabel(workId, event.unlockedAt.index) : event.unlockedAt.label}</span><p>{event.label}</p></li>)}</ol>
          {!timeline.some(event => !master || (event.axis ?? "moscow") === layer) && <StudyEmpty text="На вашей закладке в этой линии ещё нет открытых событий." />}
          {anna && places.length > 0 && <details className="school-study-places">
            <summary>Иллюстрированные места · {places.length}</summary>
            <div>{places.map(place => <figure key={place.id}>
              <SchoolIllustration src={place.imageSrc} alt="" />
              <figcaption>{place.name}</figcaption>
            </figure>)}</div>
          </details>}
        </div>)}
      {activeTab === "context" && <><p className="school-tool-explainer">{master ? "Москва 1930-х и древний Ершалаим — два разных уклада жизни внутри одного романа. Сопоставляйте быт, власть и привычки, сохраняя различие эпох." : crime ? "Петербург XIX века — не фон сам по себе: тесное жильё, улицы и повседневные правила влияют на то, как герои видят свои возможности." : "Здесь коротко о том, как были устроены повседневная жизнь, привычки, одежда и места героев. Этот фон помогает понять, что для них было обычным — и почему их выбор имел значение."}</p><div className="school-context">{[...education.creationStory, ...education.eraGuide].map(item => <article key={item.id}><p className="school-eyebrow">{item.unlockedAt?.label ?? "После чтения"}</p><h3>{item.title}</h3><p>{item.body}</p>{item.source && <a className="school-lab-source" href={item.source.url} target="_blank" rel="noreferrer">{item.source.label}<ExternalLink size={13} aria-hidden="true" /></a>}</article>)}{!education.creationStory.length && !education.eraGuide.length && <StudyEmpty text="Контекст откроется по мере чтения." />}</div></>}
      {activeTab === "parallels" && <><SchoolParallels workId={workId} parallels={lab?.parallels ?? []} />{education.letterArtifact && <TatianaLetter artifact={education.letterArtifact} />}</>}
      {activeTab === "scenes" && <>{!master && <p className="school-scene-guidance">Выберите сцену по названию. Иллюстрация и разбор относятся друг к другу: на широком экране они стоят рядом, на телефоне разбор сразу под изображением.</p>}<SchoolSceneGallery workId={workId} key={scenes.map(scene => scene.id).join("|")} scenes={scenes} characters={characters} />{education.motiveScenes?.length ? <WorkMotiveCards scenes={education.motiveScenes} onSaveThought={onSave} /> : null}</>}
      {activeTab === "psych" && (education.psychPortraits.length ? (
        <div className="school-psych-grid">
          {education.psychPortraits.map(entry => {
            const person = characters.find(character => character.id === entry.characterId)
            if (!person) return null
            return <article key={entry.id} className="school-psych-card"
              style={{ borderTopColor: portraitColors(person.portrait).fill }}>
              <header>
                <CharacterPortraitImage id={entry.id} unlocked portrait={person.portrait} size="md" />
                <div><p className="school-eyebrow">Возможное прочтение</p><h3>{entry.title}</h3></div>
              </header>
              <dl>
                <div><dt>Чего хочет</dt><dd>{entry.wants}</dd></div>
                <div><dt>Чего боится</dt><dd>{entry.fears}</dd></div>
                <div><dt>Внутреннее противоречие</dt><dd>{entry.contradiction}</dd></div>
                <div><dt>Выбор героя</dt><dd>{entry.choice}</dd></div>
              </dl>
            </article>
          })}
        </div>
      ) : <StudyEmpty text="Психологические портреты откроются по мере чтения." />)}
      {activeTab === "voices" && <div className="school-interpretations">
        <p className="school-interpretation-guidance">Здесь нет одного ответа для проверки. Выберите вопрос, сравните две точки зрения и решите, какая лучше подтверждается текстом. Начните с любого вопроса — все прочтения доступны отдельно.</p>
        {debates.length ? <>
          <div className="school-debate-choices" role="group" aria-label="Выбрать вопрос для размышления">{debates.map((debate, index) => <button key={debate.id} type="button" aria-pressed={(activeDebate?.id ?? "") === debate.id} onClick={() => setActiveDebateId(debate.id)}><span>{String(index + 1).padStart(2, "0")}</span><span>{debate.question}</span></button>)}</div>
          {activeDebate && <article className="school-debate-card">
            <p className="school-eyebrow">Вопрос {debates.findIndex(debate => debate.id === activeDebate.id) + 1} из {debates.length} · {activeDebate.positions.some(item => item.attribution) ? "Исследовательские прочтения, краткий пересказ" : "Редакционные гипотезы, не цитаты критиков"}</p>
            <h3>{activeDebate.question}</h3>
            <p className="school-debate-instruction">Откройте каждую точку зрения по отдельности. Затем решите, какая убедительнее для вас.</p>
            <div className="school-debate-positions">{activeDebate.positions.map((item, index) => <details key={item.label}>
              <summary><span>Позиция {index + 1}</span><strong>{item.label}</strong></summary>
              <p>{item.argument}</p>
              {item.attribution && <a href={item.attribution.url} target="_blank" rel="noreferrer">{item.attribution.label}<ExternalLink size={13} aria-hidden="true" /></a>}
            </details>)}</div>
            <aside className="school-debate-prompt"><p className="school-eyebrow">Вопрос к себе</p><p>{activeDebate.prompt}</p><a href={activeDebate.source.url} target="_blank" rel="noreferrer">Найти подтверждение в романе<ExternalLink size={13} aria-hidden="true" /></a></aside>
          </article>}
          <SchoolReadingPosition workId={workId} debates={debates} onSave={onSave} />
        </> : <StudyEmpty text="Разные прочтения появятся после соответствующих глав." />}
        {workId === "anna-karenina" && education.essays.length > 0 && (
          <section className="school-debate-card" aria-labelledby="school-essays-title">
            <h3 id="school-essays-title">Эссе о прочитанном</h3>
            <div className="school-debate-positions">
              {education.essays.map(essay => (
                <details key={essay.id}>
                  <summary><strong>{essay.title}</strong></summary>
                  <p>{essay.body}</p>
                  <aside className="school-debate-prompt">
                    <p className="school-eyebrow">Вопрос к себе</p>
                    <p>{essay.readerPrompt}</p>
                  </aside>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>}
    </div>
    <SchoolSources workId={workId} />
  </section>
}

function StudyEmpty({ text }: { text: string }) { return <p className="school-empty" role="status"><BookOpen size={23} aria-hidden="true" />{text}</p> }

export function SchoolSources({ workId }: { workId: string }) {
  const edition = readingEdition(workId)
  return <details className="school-sources"><summary>Текст, источники и границы разбора</summary><p>Основа — {edition.scope} Сверяйте цитаты со своим изданием. Наблюдения и редакционные гипотезы обозначены отдельно; личное прочтение не оценивается.</p><a href={edition.source.url} target="_blank" rel="noreferrer">{edition.source.label}<ExternalLink size={14} aria-hidden="true" /></a><p>Иллюстрации — художественные образы. Они не заменяют историческую карту или текст произведения.</p></details>
}
