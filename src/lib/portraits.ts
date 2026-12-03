import type { CharacterPortrait } from "@/lib/types"

/** Shared look for «Мастер и Маргарита» portraits (ink + warm paper). */
export const MASTER_PORTRAIT_STYLE = {
  worldId: "master-and-margarita",
  paper: "#f4efe4",
  ink: "#10241c",
  rim: "rgba(244,239,228,0.35)",
} as const

/** Cool ash / sodium / teal rim for Chernobyl series cast. */
export const CHERNOBYL_PORTRAIT_STYLE = {
  worldId: "chernobyl",
  paper: "#d7e0e4",
  ink: "#121a1e",
  rim: "rgba(160, 190, 185, 0.38)",
} as const

export type PortraitStyle = {
  worldId: string
  paper: string
  ink: string
  rim: string
}

/** Cool winter rim for Beartown cast. */
export const BEARTOWN_PORTRAIT_STYLE = {
  worldId: "beartown",
  paper: "#e2e8ec",
  ink: "#141c22",
  rim: "rgba(150, 175, 190, 0.4)",
} as const

/** Warm sitcom rim for Friends cast. */
export const FRIENDS_PORTRAIT_STYLE = {
  worldId: "friends",
  paper: "#f4e6d4",
  ink: "#1c1520",
  rim: "rgba(212, 160, 90, 0.4)",
} as const

/** Soft desert dusk rim for The Little Prince. */
export const LITTLE_PRINCE_PORTRAIT_STYLE = {
  worldId: "little-prince",
  paper: "#f2e8d4",
  ink: "#1a2438",
  rim: "rgba(242, 193, 78, 0.42)",
} as const

/** Forest green and antique copper for the first Harry Potter film. */
export const HARRY_POTTER_FILM_PORTRAIT_STYLE = {
  worldId: "harry-potter-film",
  paper: "#d7cbb0",
  ink: "#10241c",
  rim: "rgba(184, 116, 62, 0.46)",
} as const

export function portraitStyleForWorld(workId?: string): PortraitStyle {
  if (workId === "chernobyl") return CHERNOBYL_PORTRAIT_STYLE
  if (workId === "beartown") return BEARTOWN_PORTRAIT_STYLE
  if (workId === "friends") return FRIENDS_PORTRAIT_STYLE
  if (workId === "little-prince") return LITTLE_PRINCE_PORTRAIT_STYLE
  if (workId === "harry-potter-film") return HARRY_POTTER_FILM_PORTRAIT_STYLE
  return MASTER_PORTRAIT_STYLE
}

export const PORTRAIT_ACCENTS: Record<
  CharacterPortrait["accent"],
  { fill: string; glow: string }
> = {
  ink: { fill: "#1a3328", glow: "#d7cbb6" },
  ochre: { fill: "#8a6230", glow: "#d4a05a" },
  ember: { fill: "#6b2e24", glow: "#d46a6a" },
  mist: { fill: "#2a4450", glow: "#9eb6c2" },
  blood: { fill: "#5c1f2a", glow: "#c45a6a" },
  gold: { fill: "#a07830", glow: "#e6c27a" },
}

/** Generic locked silhouette — same for everyone so names stay hidden. */
export const LOCKED_SILHOUETTE_PATH =
  "M12 3.5c-2.2 0-4 1.9-4 4.2 0 2.2 1.6 4 4 4s4-1.8 4-4c0-2.3-1.8-4.2-4-4.2zm0 10.2c-3.6 0-6.8 2-6.8 5.1v1.2h13.6v-1.2c0-3.1-3.2-5.1-6.8-5.1z"

export const MOTIF_PATHS: Record<CharacterPortrait["motif"], string> = {
  cloak:
    "M12 2.8c-2.4 0-4.3 2-4.3 4.5v2.2L4.2 16.5h15.6L16.3 9.5V7.3c0-2.5-1.9-4.5-4.3-4.5z",
  hat: "M4 14.5h16l-1.2-2.2H5.2zm8-11c-2.8 0-5 1.8-5 4.2v2.5h10V7.7c0-2.4-2.2-4.2-5-4.2z",
  cat: "M5 18c0-4.2 3-7.5 7-7.5s7 3.3 7 7.5H5zm3.2-9.2 1.6-3.2 1.4 2.1L12 5l1 2.7 1.4-2.1 1.6 3.2z",
  crown:
    "M4 16.5h16l-1.5-8-3.5 3.2L12 5.5 9 11.7 5.5 8.5zM6.5 18h11v1.5h-11z",
  quill:
    "M16.8 3.5 7 14.2l-.8 4.1 4-1.1L19.8 6.7zM6.2 18.8l1.5-1.5 1.2 1.3z",
  wing: "M4 12c3.5-1 6-4.2 7.2-8 1.2 3.8 3.7 7 7.2 8-3.2 1.2-5.5 3.8-6.4 7.2-.9-3.4-3.2-6-7.2-7.2z",
  mask: "M4.5 10.5c0-3 3.3-5.5 7.5-5.5s7.5 2.5 7.5 5.5c0 2.2-1.8 3.4-3.4 4.2L12 18l-4.1-3.3C6.3 13.9 4.5 12.7 4.5 10.5z",
  spectacles:
    "M7.5 12.5a2.8 2.8 0 1 0 0.1 0zm9 0a2.8 2.8 0 1 0 0.1 0zM10.2 12.2h3.6M5 12.2H3.8M20.2 12.2H19",
}

export function portraitColors(portrait?: CharacterPortrait) {
  if (!portrait) {
    return PORTRAIT_ACCENTS.ink
  }
  return PORTRAIT_ACCENTS[portrait.accent]
}
