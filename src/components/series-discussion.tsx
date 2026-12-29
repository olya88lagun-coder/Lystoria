"use client"

import { useAccess } from "@/lib/access-context"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { resolveDiscussionTarget, type DiscussionTarget } from "@/lib/discussion-target"
import { mediaUrl } from "@/lib/media-url"
import type { Bookmark, Work, World } from "@/lib/types"
import { DiscussionDrawer, discussionReturnLabel } from "./discussion-drawer"
import { WorkAiChat } from "./work-ai-chat"

export function SeriesDiscussion({ work, world, bookmark, target, close }: {
  work: Work; world: World; bookmark: Bookmark; target: DiscussionTarget; close: () => void
}) {
  const { guest, status } = useAccess()
  const subject = resolveDiscussionTarget(world, bookmark, target)
  if (!subject || bookmark.kind !== "episode") return null
  const scene = subject.kind === "scene" ? world.confusionNodes.find(node => node.id === subject.id) : undefined
  const position = scene?.unlockedAt
  return <DiscussionDrawer className="series-drawer" close={close}
    label={scene ? "К серии" : discussionReturnLabel(subject.kind)}>
    <div className="series-drawer-title">
      <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)} alt="" width={52} height={52} />
      <div><p>{work.title}</p><h2>Беседа с лисом</h2></div>
    </div>
    <div className="series-drawer-body">
      {position?.kind === "episode" && <p className="series-scene-position">Сезон {position.season} · Серия {position.episode}</p>}
      <h3>{subject.label}</h3>
      {scene?.discussionQuestion && <p>{scene.discussionQuestion}</p>}
      <details>
        <summary>{scene ? "Версия лиса" : subject.kind === "place" ? "Что известно о месте" : "Что мы уже знаем"}</summary>
        <p>{subject.facts}</p>
      </details>
      <p className="series-chat-limit">Без спойлеров после вашей отметки · сезон {bookmark.season}, серия {bookmark.episode}.</p>
      {guest || status !== "ok"
        ? <p role="status">{guest ? "Чтобы задать свой вопрос, войдите через профиль." : "Личная беседа пока недоступна."}</p>
        : <WorkAiChat embedded work={work} bookmark={bookmark} feature="companion"
            title={subject.label} subtitle="" prompts={subject.prompts} promptsLabel=""
            emptyHint="С чего начнём?" placeholder="Что хочется обсудить?"
            noBookmarkHint="Сначала отметьте просмотренную серию." showNoWorldBanner={false}
            className="series-ai-chat" discussionTarget={target} discussionKey={subject.key} />}
    </div>
  </DiscussionDrawer>
}
