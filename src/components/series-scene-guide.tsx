import { mediaUrl } from "@/lib/media-url"
import type { SeriesSeasonSpec } from "@/lib/series-shell"
import type { Character, ConfusionNode, EpisodeGuide, Place, TimelineEvent } from "@/lib/types"
import "./series-scene-guide.css"

type Props = {
  hasMap: boolean
  finalePrompt?: string
  seasons: readonly SeriesSeasonSpec[]
  season: number
  episode: number | null
  guides: EpisodeGuide[]
  events: TimelineEvent[]
  topics: ConfusionNode[]
  cast: Character[]
  places: Place[]
  quizAvailable: boolean
  onSeason: (season: number) => void
  onEpisode: (episode: number) => void
  onScene: (id: string) => void
  onPerson: (id: string) => void
  onMap: (id: string) => void
  onQuiz: () => void
  onDiary: () => void
  onProgress: () => void
}

export function SeriesSceneGuide({
  hasMap, finalePrompt, seasons, season, episode, guides, events, topics, cast, places, quizAvailable,
  onSeason, onEpisode, onScene, onPerson, onMap, onQuiz, onDiary, onProgress,
}: Props) {
  const count = seasons.find(s => s.season === season)?.episodeCount ?? 0
  const available = guides.filter(g => g.season === season && g.hint)
  const guide = available.find(g => g.episode === episode) ?? available.at(-1)
  const matches = (item: TimelineEvent | ConfusionNode) =>
    item.unlockedAt.kind === "episode" && item.unlockedAt.season === season &&
    item.unlockedAt.episode === guide?.episode
  const scene = topics.find(matches)
  const event = events.find(matches)
  const place = places.find(p => event?.placeIds?.includes(p.id))
  const people = cast.filter(p => event?.characterIds?.includes(p.id))
  const finale = guide?.episode === count

  return (
    <section id="series-cases" tabIndex={-1} className="series-cases" aria-label="Путь по сезону">
      <div className="case-heading">
        <h2>По следам событий</h2>
        <div role="group" aria-label="Сезоны пути">
          {seasons.map(s => (
            <button key={s.season} type="button" aria-pressed={s.season === season}
              onClick={() => onSeason(s.season)}>Сезон {s.season}</button>
          ))}
        </div>
      </div>
      <div className="case-numbers" role="group" aria-label="Выбор серии">
        {Array.from({ length: count }, (_, i) => {
          const n = i + 1
          const open = available.some(g => g.episode === n)
          return (
            <button key={n} type="button" aria-pressed={guide?.episode === n}
              disabled={!open} onClick={() => onEpisode(n)}
              aria-label={`Серия ${n}${open ? "" : ", ещё не просмотрена"}`}>
              {String(n).padStart(2, "0")}
            </button>
          )
        })}
      </div>
      <p className="case-status">Открыто {available.length} из {count} · При выборе серии закладка останется на месте.</p>
      {guide && event && scene ? (
        <article key={scene.id} className="case-file" aria-labelledby="case-title">
          <div className="case-image">
            {scene.imageSrc && <img src={mediaUrl(scene.imageSrc)} alt="" width="600" height="800" />}
            <span>{finale ? "Финал сезона" : `Сезон ${season}  /  Серия ${guide.episode}`}</span>
          </div>
          <div className="case-text">
            <div aria-live="polite" aria-atomic="true">
              <p className="case-code">{guide.label === `Серия ${guide.episode} · ${event.label}` ? `Серия ${guide.episode}` : guide.label}</p>
              <h3 id="case-title">{event.label}</h3>
              <p>{guide.hint}</p>
            </div>
            <details className="case-reading">
              <summary>{scene.title}</summary>
              <p><strong>Версия лиса</strong> {scene.summary}</p>
            </details>
            {scene.discussionQuestion && <p className="case-question">{scene.discussionQuestion}</p>}
            <div className="case-actions">
              <button type="button" onClick={() => onScene(scene.id)}>Обсудить с лисом <span aria-hidden="true">↗</span></button>
              {place && <button type="button" onClick={() => onMap(place.id)}>{hasMap ? "На карте" : "Место"} · {place.name}</button>}
            </div>
            <div className="case-cast">
              <span>Герои</span>
              {people.map(person => (
                <button type="button" key={person.id} onClick={() => onPerson(person.id)}>{person.name}</button>
              ))}
            </div>
          </div>
        </article>
      ) : (
        <div className="case-empty">
          <h3>Здесь начнётся новый сезон</h3>
          <p>Укажите последнюю просмотренную серию или вернитесь к предыдущему сезону.</p>
          <button type="button" className="master-secondary" onClick={onProgress}>Указать просмотр</button>
        </div>
      )}
      {finale && scene && (
        <div className="case-finale">
          <h3>После финала</h3>
          <p>{finalePrompt ?? (season === 1 ? "У каждого было всего несколько минут на воле. Чьё решение вы поняли лучше всего?" : "С кем вы мысленно остались в последнем кадре — с Марком или с Джеммой?")}</p>
          <div className="case-actions">
            {quizAvailable && <button type="button" onClick={onQuiz}>Проверить себя</button>}
            <button type="button" onClick={onDiary}>Записать впечатление</button>
          </div>
        </div>
      )}
    </section>
  )
}
