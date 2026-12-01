import { isUnlocked } from "@/lib/bookmark"
import type { Bookmark, Character, Relation, World } from "@/lib/types"

export type CastGraphNode = {
  id: string
  name: string
  shortLabel: string
  role?: string
  x: number
  y: number
}

export type CastGraphEdge = {
  id: string
  from: string
  to: string
  relation: string
}

export type CastGraph = {
  nodes: CastGraphNode[]
  edges: CastGraphEdge[]
  lockedCharacters: number
  lockedRelations: number
  width: number
  height: number
}

export function shortCharacterLabel(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? name
  return first.length > 12 ? `${first.slice(0, 11)}…` : first
}

export function unlockedCharacters(
  characters: Character[],
  bookmark: Bookmark
): Character[] {
  return characters.filter((c) => isUnlocked(c.unlockedAt, bookmark))
}

export function unlockedRelations(
  relations: Relation[],
  characters: Character[],
  bookmark: Bookmark
): Relation[] {
  const openIds = new Set(
    unlockedCharacters(characters, bookmark).map((c) => c.id)
  )
  return relations.filter(
    (r) =>
      isUnlocked(r.unlockedAt, bookmark) &&
      openIds.has(r.from) &&
      openIds.has(r.to)
  )
}

/** Deterministic circular layout — stable across renders for the same set. */
export function layoutNodes(
  characters: Character[],
  width: number,
  height: number
): CastGraphNode[] {
  const cx = width / 2
  const cy = height / 2
  const count = characters.length

  if (count === 0) return []
  if (count === 1) {
    const only = characters[0]
    return [
      {
        id: only.id,
        name: only.name,
        shortLabel: shortCharacterLabel(only.name),
        role: only.role,
        x: cx,
        y: cy,
      },
    ]
  }

  const radius = Math.min(width, height) * (count <= 4 ? 0.28 : 0.34)
  return characters.map((character, index) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / count
    return {
      id: character.id,
      name: character.name,
      shortLabel: shortCharacterLabel(character.name),
      role: character.role,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    }
  })
}

export function buildCastGraph(
  world: World,
  bookmark: Bookmark,
  size = 640
): CastGraph {
  const openChars = unlockedCharacters(world.characters, bookmark)
  const openRels = unlockedRelations(
    world.relations,
    world.characters,
    bookmark
  )
  const nodes = layoutNodes(openChars, size, size)

  return {
    nodes,
    edges: openRels.map((r) => ({
      id: `${r.from}:${r.to}:${r.relation}`,
      from: r.from,
      to: r.to,
      relation: r.relation,
    })),
    lockedCharacters: world.characters.length - openChars.length,
    lockedRelations: world.relations.length - openRels.length,
    width: size,
    height: size,
  }
}
