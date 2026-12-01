import { isUnlocked } from "@/lib/bookmark"
import type {
  Bookmark,
  Character,
  CharacterPortrait,
  Relation,
  World,
} from "@/lib/types"

export type CastGraphNode = {
  id: string
  unlocked: boolean
  name: string
  shortLabel: string
  role?: string
  portrait?: CharacterPortrait
  unlockedAt: Bookmark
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
  unlockedCount: number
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

/** Deterministic circular layout — stable across bookmark moves. */
export function layoutCharacters(
  characters: Character[],
  width: number,
  height: number
): { id: string; x: number; y: number }[] {
  const cx = width / 2
  const cy = height / 2
  const count = characters.length

  if (count === 0) return []
  if (count === 1) {
    return [{ id: characters[0].id, x: cx, y: cy }]
  }

  const radius = Math.min(width, height) * (count <= 4 ? 0.28 : 0.36)
  return characters.map((character, index) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * index) / count
    return {
      id: character.id,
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
  const openIds = new Set(openChars.map((c) => c.id))
  const openRels = unlockedRelations(
    world.relations,
    world.characters,
    bookmark
  )
  const positions = layoutCharacters(world.characters, size, size)
  const byId = new Map(world.characters.map((c) => [c.id, c]))

  const nodes: CastGraphNode[] = positions.map((pos) => {
    const character = byId.get(pos.id)
    if (!character) {
      return {
        id: pos.id,
        unlocked: false,
        name: "",
        shortLabel: "",
        unlockedAt: { kind: "moment", label: "" },
        x: pos.x,
        y: pos.y,
      }
    }
    const unlocked = openIds.has(character.id)
    return {
      id: character.id,
      unlocked,
      name: unlocked ? character.name : "",
      shortLabel: unlocked ? shortCharacterLabel(character.name) : "",
      role: unlocked ? character.role : undefined,
      portrait: character.portrait,
      unlockedAt: character.unlockedAt,
      x: pos.x,
      y: pos.y,
    }
  })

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
    unlockedCount: openChars.length,
    width: size,
    height: size,
  }
}
