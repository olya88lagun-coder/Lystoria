"use client"

import { useEffect, useMemo, useState, type PointerEvent } from "react"
import {
  CharacterPortraitImage,
  CharacterPortraitMark,
  CharacterPortraitNode,
} from "@/components/character-portrait"
import { EchoPanel } from "@/components/echo-surface"
import { buildCastGraph, type CastGraphNode } from "@/lib/cast-graph"
import { portraitStyleForWorld } from "@/lib/portraits"
import { unlockHint } from "@/lib/unlock-hint"
import type { Bookmark, Work } from "@/lib/types"
import { useWorkWorld } from "@/lib/work-world-context"

export function WorkCast({
  work,
  bookmark,
}: {
  work: Work
  bookmark: Bookmark
}) {
  const { ready, payload } = useWorkWorld()
  const world = payload?.world ?? null
  const graph = useMemo(
    () => (world ? buildCastGraph(world, bookmark, 640) : null),
    [world, bookmark]
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number }>
  >({})
  const [draggingId, setDraggingId] = useState<string | null>(null)

  useEffect(() => {
    if (!graph) {
      setPositions({})
      setSelectedId(null)
      return
    }
    const next: Record<string, { x: number; y: number }> = {}
    for (const node of graph.nodes) {
      next[node.id] = { x: node.x, y: node.y }
    }
    setPositions(next)
    setSelectedId((prev) =>
      prev && graph.nodes.some((n) => n.id === prev) ? prev : null
    )
  }, [graph])

  if (!ready) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">Загружаем героев…</p>
      </EchoPanel>
    )
  }

  if (!world || !graph) {
    return (
      <EchoPanel>
        <p className="text-sm text-[#d7cbb6]">
          Для «{work.title}» пока нет курируемого списка героев. Когда мир
          появится в каталоге Листории, связи откроются по закладке.
        </p>
      </EchoPanel>
    )
  }

  const selected: CastGraphNode | null =
    graph.nodes.find((n) => n.id === selectedId) ?? null
  const silhouetteSrc = world.silhouetteSrc
  const portraitStyle = portraitStyleForWorld(work.id)
  const selectedEdges =
    selected?.unlocked
      ? graph.edges.filter(
          (e) => e.from === selected.id || e.to === selected.id
        )
      : []

  const nodeAt = (id: string) =>
    positions[id] ?? graph.nodes.find((n) => n.id === id) ?? { x: 0, y: 0 }

  function onPointerDown(id: string, event: PointerEvent) {
    ;(event.currentTarget as Element).setPointerCapture(event.pointerId)
    setSelectedId(id)
    setDraggingId(id)
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!draggingId || !graph) return
    const svg = event.currentTarget
    const rect = svg.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * graph.width
    const y = ((event.clientY - rect.top) / rect.height) * graph.height
    setPositions((prev) => ({
      ...prev,
      [draggingId]: {
        x: Math.min(graph.width - 28, Math.max(28, x)),
        y: Math.min(graph.height - 28, Math.max(28, y)),
      },
    }))
  }

  function onPointerUp() {
    setDraggingId(null)
  }

  return (
    <EchoPanel className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
            Герои и связи
          </h3>
          <p className="mt-1 text-sm text-[#d7cbb6]/75">
            Портреты по описанию внешности. Силуэты ждут закладку; граф показывает
            открытые связи.
          </p>
        </div>
        {graph.lockedCharacters > 0 && (
          <span className="text-sm text-[#d7cbb6]/70">
            ещё {graph.lockedCharacters} в тени
          </span>
        )}
      </div>

      <section className="space-y-3 px-1">
        <h4 className="text-sm uppercase tracking-[0.18em] text-[#d4a05a]/85">
          Галерея
        </h4>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {graph.nodes.map((node) => (
            <button
              key={`gallery-${node.id}`}
              type="button"
              onClick={() => setSelectedId(node.id)}
              className="group text-left transition"
            >
              <CharacterPortraitImage
                id={node.id}
                unlocked={node.unlocked}
                portrait={node.portrait}
                silhouetteSrc={silhouetteSrc}
                active={selectedId === node.id}
                size="hero"
                alt={node.name}
                className="border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition group-hover:border-[#d4a05a]/40"
              />
              <span className="mt-2 block text-center text-xs text-[#d7cbb6]">
                {node.unlocked ? node.name : "В тени"}
              </span>
              {!node.unlocked ? (
                <span className="mt-0.5 block text-center text-[10px] uppercase tracking-[0.12em] text-[#d4a05a]/75">
                  откроется {unlockHint(node.unlockedAt)}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </section>

      {graph.nodes.length === 0 ? (
        <p className="px-2 text-sm text-[#d7cbb6]/70">
          Двиньте закладку вперёд — герои появятся по мере сюжета.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#07140f]/50">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 30% 20%, rgba(212,160,90,0.18), transparent 42%), radial-gradient(circle at 70% 80%, rgba(45,90,70,0.35), transparent 50%)",
              }}
            />
            <svg
              viewBox={`0 0 ${graph.width} ${graph.height}`}
              className="relative z-[1] h-auto w-full touch-none"
              role="img"
              aria-label="Граф героев с портретами и силуэтами"
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              <defs>
                <filter id="cast-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {graph.edges.map((edge) => {
                const from = nodeAt(edge.from)
                const to = nodeAt(edge.to)
                const active =
                  selectedId != null &&
                  (edge.from === selectedId || edge.to === selectedId)
                const mx = (from.x + to.x) / 2
                const my = (from.y + to.y) / 2 - 18
                return (
                  <g key={edge.id}>
                    <path
                      d={`M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`}
                      fill="none"
                      stroke={active ? "#d4a05a" : "rgba(215,203,182,0.28)"}
                      strokeWidth={active ? 2.4 : 1.4}
                      className="transition-[stroke,stroke-width] duration-300"
                    />
                    {active && (
                      <text
                        x={mx}
                        y={my - 14}
                        textAnchor="middle"
                        fill="#d4a05a"
                        style={{ fontSize: 10, letterSpacing: "0.04em" }}
                      >
                        {edge.relation}
                      </text>
                    )}
                  </g>
                )
              })}

              {graph.nodes.map((node, index) => {
                const pos = nodeAt(node.id)
                const active = selectedId === node.id
                const linked =
                  node.unlocked &&
                  selectedId != null &&
                  graph.edges.some(
                    (e) =>
                      (e.from === selectedId && e.to === node.id) ||
                      (e.to === selectedId && e.from === node.id)
                  )
                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className="cast-node-enter cursor-grab active:cursor-grabbing"
                    style={{ animationDelay: `${index * 35}ms` }}
                    filter={active && node.unlocked ? "url(#cast-glow)" : undefined}
                    onPointerDown={(event) => onPointerDown(node.id, event)}
                  >
                    <CharacterPortraitNode
                      id={node.id}
                      unlocked={node.unlocked}
                      portrait={node.portrait}
                      silhouetteSrc={silhouetteSrc}
                      style={portraitStyle}
                      active={active}
                      linked={linked}
                    />
                    {node.unlocked && (
                      <text
                        y={44}
                        textAnchor="middle"
                        fill="#f4efe4"
                        style={{ fontSize: 12, fontWeight: 500 }}
                        className="select-none"
                      >
                        {node.shortLabel}
                      </text>
                    )}
                    <title>
                      {node.unlocked
                        ? `${node.name}${node.role ? ` — ${node.role}` : ""}`
                        : "Фигура ещё скрыта закладкой"}
                    </title>
                  </g>
                )
              })}
            </svg>
          </div>

          <aside className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
            {selected?.unlocked ? (
              <div className="space-y-4">
                <CharacterPortraitImage
                  id={`panel-${selected.id}`}
                  unlocked
                  portrait={selected.portrait}
                  silhouetteSrc={silhouetteSrc}
                  active
                  size="hero"
                  alt={selected.name}
                  className="max-h-64 border border-white/10"
                />
                <div>
                  <h4 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4]">
                    {selected.name}
                  </h4>
                  {selected.role && (
                    <p className="mt-1 text-sm text-[#d4a05a]/90">
                      {selected.role}
                    </p>
                  )}
                </div>
                {selected.portrait?.description && (
                  <p className="text-sm leading-relaxed text-[#d7cbb6]/85">
                    {selected.portrait.description}
                  </p>
                )}
                {selectedEdges.length > 0 ? (
                  <ul className="space-y-2 text-sm text-[#d7cbb6]">
                    {selectedEdges.map((edge) => {
                      const otherId =
                        edge.from === selected.id ? edge.to : edge.from
                      const other = graph.nodes.find((n) => n.id === otherId)
                      if (!other?.unlocked) return null
                      return (
                        <li key={edge.id}>
                          <button
                            type="button"
                            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left transition hover:border-[#d4a05a]/40 hover:bg-white/10"
                            onClick={() => setSelectedId(otherId)}
                          >
                            <CharacterPortraitMark
                              id={`edge-${other.id}`}
                              unlocked
                              portrait={other.portrait}
                              silhouetteSrc={silhouetteSrc}
                              style={portraitStyle}
                              size="sm"
                              alt={other.name}
                            />
                            <span>
                              <span className="text-[#d4a05a]">
                                {edge.relation}
                              </span>
                              <span className="mt-0.5 block text-[#f4efe4]">
                                {other.name}
                              </span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="text-sm text-[#d7cbb6]/70">
                    Пока нет открытых связей у этого героя.
                  </p>
                )}
              </div>
            ) : selected ? (
              <div className="space-y-3">
                <CharacterPortraitImage
                  id={`locked-${selected.id}`}
                  unlocked={false}
                  silhouetteSrc={silhouetteSrc}
                  size="hero"
                  className="max-h-56 border border-dashed border-white/15"
                />
                <h4 className="font-[family-name:var(--font-display)] text-xl text-[#f4efe4]">
                  В тени
                </h4>
                <p className="text-sm leading-relaxed text-[#d7cbb6]/80">
                  Силуэт уже на графе. Имя и портрет откроются{" "}
                  {unlockHint(selected.unlockedAt)} — двигайте закладку.
                </p>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#d7cbb6]/80">
                Выберите героя в галерее или на графе — справа портрет и связи.
              </p>
            )}

            {graph.lockedRelations > 0 && (
              <p className="mt-6 text-xs text-[#d7cbb6]/55">
                Связей скрыто: {graph.lockedRelations}
              </p>
            )}
          </aside>
        </div>
      )}
    </EchoPanel>
  )
}
