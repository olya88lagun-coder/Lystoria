import {
  LOCKED_SILHOUETTE_PATH,
  MASTER_PORTRAIT_STYLE,
  MOTIF_PATHS,
  portraitColors,
} from "@/lib/portraits"
import type { CharacterPortrait } from "@/lib/types"

/** Inline SVG mark for the cast graph (nested inside the graph svg). */
export function CharacterPortraitNode({
  id,
  unlocked,
  portrait,
  active = false,
  linked = false,
}: {
  id: string
  unlocked: boolean
  portrait?: CharacterPortrait
  active?: boolean
  linked?: boolean
}) {
  const colors = portraitColors(portrait)
  const radius = active ? 30 : 26
  const gradId = `cast-grad-${id}`

  if (!unlocked) {
    return (
      <>
        <circle
          r={radius}
          fill="#0a1612"
          stroke="rgba(215,203,182,0.25)"
          strokeWidth={1.5}
          strokeDasharray="3.5 3"
        />
        <g transform="translate(-12,-12) scale(1)">
          <path d={LOCKED_SILHOUETTE_PATH} fill="rgba(215,203,182,0.38)" />
        </g>
      </>
    )
  }

  const motif = portrait?.motif ?? "mask"
  return (
    <>
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%">
          <stop offset="0%" stopColor={colors.glow} stopOpacity="0.9" />
          <stop offset="65%" stopColor={colors.fill} />
          <stop offset="100%" stopColor={MASTER_PORTRAIT_STYLE.ink} />
        </radialGradient>
      </defs>
      <circle
        r={radius}
        fill={`url(#${gradId})`}
        stroke={
          active
            ? MASTER_PORTRAIT_STYLE.paper
            : linked
              ? colors.glow
              : MASTER_PORTRAIT_STYLE.rim
        }
        strokeWidth={active ? 2.6 : 1.6}
        className="transition-all duration-300"
      />
      <g transform="translate(-12,-13) scale(1)">
        <path
          d={MOTIF_PATHS[motif]}
          fill={MASTER_PORTRAIT_STYLE.paper}
          fillOpacity={0.94}
        />
      </g>
    </>
  )
}

/** Standalone portrait for the detail panel. */
export function CharacterPortraitMark({
  id,
  unlocked,
  portrait,
  active = false,
  size = 72,
  className,
}: {
  id: string
  unlocked: boolean
  portrait?: CharacterPortrait
  active?: boolean
  size?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-32 -32 64 64"
      className={className}
      aria-hidden
    >
      <CharacterPortraitNode
        id={id}
        unlocked={unlocked}
        portrait={portrait}
        active={active}
      />
    </svg>
  )
}
