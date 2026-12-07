"use client"

import Link from "next/link"
import { useState } from "react"
import { WorkBookmark } from "./work-bookmark"
import { WorkDiary } from "./work-diary"
import { WorkAiChat } from "./work-ai-chat"
import { InceptionUnderstandingCheck } from "./inception-understanding-check"
import { useStore } from "@/lib/store"
import { useWorkWorld } from "@/lib/work-world-context"
import { mediaUrl } from "@/lib/media-url"
import { prestigeFilmSections, resolvePrestigeFilmSection } from "@/lib/prestige-workspace"
import type { Work } from "@/lib/types"

export function PrestigeFilmWorkspace({ work, initialTab }: { work: Work; initialTab?: string }) {
  const { getProgress, addNote } = useStore()
  const { ready, payload } = useWorkWorld()
  const [section, setSection] = useState(() => resolvePrestigeFilmSection(initialTab))
  const [topicId, setTopicId] = useState<string | undefined>()
  const bookmark = getProgress(work.id).bookmark
  const complete = bookmark.kind === "timecode" && bookmark.label === "Фильм просмотрен" && bookmark.seconds >= 7800
  const world = payload?.world
  function navigate(next: typeof section) {
    setSection(next)
    const url = new URL(window.location.href)
    url.searchParams.set("tab", next === "about" ? "guide" : next === "world" ? "cast" : next === "discuss" ? "companion" : "diary")
    window.history.replaceState(null, "", url.toString())
  }
  return <article className="work-page prestige-film">
    <header className="prestige-intro">
      <nav aria-label="Навигация"><Link href="/catalog">Каталог</Link><span> / </span><Link href="/catalog/films">Фильмы</Link></nav>
      <p className="film-eyebrow">Кристофер Нолан · 2006 · США / Великобритания · 130 минут</p>
      <h1>Престиж</h1>
      <p>Два иллюзиониста превращают профессиональное соперничество в личную одержимость. Следите за тем, как фильм строит версии событий, показывает цену секрета и заставляет зрителя пересматривать увиденное.</p>
      <p className="film-hero-note">Без спойлеров до отметки о полном просмотре</p>
    </header>
    <section className="prestige-sections">
      <nav className="world-tabs" aria-label="Разделы фильма">
        {prestigeFilmSections.map((item) => <button key={item.id} aria-pressed={section === item.id} onClick={() => navigate(item.id)}>{item.label}</button>)}
      </nav>
      {!ready ? <p className="story-notice">Загружаем сохранённую границу просмотра…</p> : null}
      {section === "about" && <div className="prestige-panel"><p className="film-eyebrow">О фильме</p><h2>Смотреть на сцену и за кулисы</h2><p>«Престиж» соединяет историю двух соперников с устройством сценического фокуса. До полного просмотра здесь доступны только вводная информация и закладка. Герои, места, последовательность событий и разбор откроются после просмотра всего фильма.</p><WorkBookmark work={work} />
        <p className="prestige-source">Источники: <a href="https://d23.com/a-to-z/prestige-the-film/" target="_blank" rel="noreferrer">D23</a> · <a href="https://catalog.afi.com/Catalog/moviedetails/63992" target="_blank" rel="noreferrer">AFI Catalog</a></p>
      </div>}
      {section === "world" && (complete && world ? <div className="prestige-world-grid">
        <section className="prestige-panel"><p className="film-eyebrow">Герои</p><h2>Люди по обе стороны сцены</h2><div className="prestige-cards">{payload.unlocked.characters.map((person) => <article key={person.id} className="prestige-card">{person.portrait?.imageSrc && <img src={mediaUrl(person.portrait.imageSrc)} alt={person.name} loading="lazy" />}<h3>{person.name}</h3><p>{person.role}</p></article>)}</div><ul className="prestige-relations">{world.relations.map((relation) => <li key={`${relation.from}-${relation.to}`}><strong>{payload.unlocked.characters.find((item) => item.id === relation.from)?.name} — {payload.unlocked.characters.find((item) => item.id === relation.to)?.name}:</strong> {relation.relation}</li>)}</ul></section>
        <section className="prestige-panel"><p className="film-eyebrow">Места и события</p><h2>Закулисье, лаборатория, сцена</h2><div className="prestige-cards">{payload.unlocked.places.map((place) => <article key={place.id} className="prestige-card">{place.imageSrc && <img src={mediaUrl(place.imageSrc)} alt={place.name} loading="lazy" />}<h3>{place.name}</h3><p>{place.note}</p></article>)}</div><div className="prestige-timeline">{(["chronology", "film-order"] as const).map((axis) => <section key={axis}><h3>{axis === "chronology" ? "Порядок событий истории" : "Порядок рассказа в фильме"}</h3><ol>{payload.unlocked.timeline.filter((event) => event.axis === axis).map((event) => <li key={event.id}>{event.label}</li>)}</ol></section>)}</div></section>
      </div> : <div className="prestige-panel film-boundary"><p className="film-eyebrow">После полного просмотра</p><h2>Мир пока за кулисами</h2><p>Отметьте просмотр всех 130 минут в разделе «О фильме», и здесь появятся герои, иллюстрации и события.</p><button className="master-primary" onClick={() => navigate("about")}>Отметить просмотр</button></div>)}
      {section === "discuss" && (complete && world ? <div className="prestige-panel"><p className="film-eyebrow">Обсудить</p><h2>Как устроен фокус фильма</h2><p>Выберите тему, чтобы поговорить о деталях и своих версиях. Факты фильма отделены от интерпретаций.</p><figure className="prestige-analysis-figure"><img src={mediaUrl("/places/the-prestige/water-tank.webp")} alt="Водный резервуар из сцены финального анализа" /><figcaption>Иллюстрация к разбору сцены: водный резервуар и цена сценического эффекта.</figcaption></figure><div className="prestige-topic-list">{payload.unlocked.confusionNodes.map((node) => <button key={node.id} className="master-secondary" onClick={() => setTopicId(node.id)}>{node.title}</button>)}</div>{topicId && <WorkAiChat work={work} bookmark={bookmark} feature="explain" title="Разобрать тему" subtitle="Опираемся на события фильма и различаем факт и трактовку." prompts={[]} promptsLabel="Вопросы к теме" emptyHint="Задайте вопрос по выбранной теме." placeholder="Что хотите обсудить?" noBookmarkHint="Отметьте просмотр, чтобы начать разбор." showNoWorldBanner={false} discussionTarget={{ kind: "scene", id: topicId }} discussionKey={`scene:${topicId}`} />}<section className="prestige-quiz"><InceptionUnderstandingCheck questions={world.understandingCheck?.questions} topics={payload.unlocked.confusionNodes} recordTitle="Проверка понимания «Престижа»" onSave={(text) => addNote(work.id, bookmark, text)} onOpenNotes={() => navigate("records")} onReview={(id) => { setTopicId(id); window.scrollTo({ top: 0, behavior: "smooth" }) }} /></section></div> : <div className="prestige-panel film-boundary"><p className="film-eyebrow">После полного просмотра</p><h2>Сначала досмотрите фильм</h2><p>Разбор содержит сюжетные детали и станет доступен после отметки о полном просмотре.</p><button className="master-primary" onClick={() => navigate("about")}>Перейти к отметке</button></div>)}
      {section === "records" && <div className="prestige-panel"><p className="film-eyebrow">Мои записи</p><h2>Что осталось после фильма</h2><WorkDiary work={work} bookmark={bookmark} title="Личные заметки" /></div>}
    </section>
  </article>
}
