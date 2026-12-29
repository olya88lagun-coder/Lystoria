import {
  LOCKED_SILHOUETTE_PATH,
  MASTER_PORTRAIT_STYLE,
  MOTIF_PATHS,
  portraitColors,
  type PortraitStyle,
} from "@/lib/portraits"
import type { CharacterPortrait } from "@/lib/types"
import { mediaUrl } from "@/lib/media-url"
import { DEFAULT_SILHOUETTE_SRC } from "@/lib/world-assets"
import { cn } from "@/lib/utils"
import { ZoomableImage } from "./zoomable-image"

type PortraitVisualProps = {
  id: string
  unlocked: boolean
  portrait?: CharacterPortrait
  /** World-specific locked silhouette; falls back to Master exemplar. */
  silhouetteSrc?: string
  /** Graph/chrome colors; defaults to Master ink/paper. */
  style?: PortraitStyle
  active?: boolean
  linked?: boolean
  className?: string
  size?: "sm" | "md" | "lg" | "hero"
  alt?: string
  /** Open lightbox on click. Do not use inside another button. */
  zoomable?: boolean
}

const sizeClass = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-20 w-20",
  hero: "aspect-[3/4] w-full",
} as const

/** Raster portrait (or silhouette) for gallery / panel / graph chips. */
export function CharacterPortraitImage({
  unlocked,
  portrait,
  silhouetteSrc = DEFAULT_SILHOUETTE_SRC,
  active = false,
  className,
  size = "md",
  alt = "",
  zoomable = false,
}: PortraitVisualProps & { alt?: string }) {
  const src =
    mediaUrl(
      unlocked && portrait?.imageSrc ? portrait.imageSrc : silhouetteSrc
    ) ?? silhouetteSrc
  const imgClassName = cn(
    "object-cover",
    size !== "hero" && (src.includes("/portraits/jane-eyre/") || src.includes("/portraits/nineteen-eighty-four/")) && "object-top",
    size === "hero" ? "rounded-2xl" : "rounded-full",
    sizeClass[size],
    active && "ring-2 ring-[#d4a05a] ring-offset-2 ring-offset-[#07140f]",
    !unlocked && "opacity-80 saturate-50",
    className
  )

  if (zoomable && unlocked && portrait?.imageSrc) {
    return (
      <ZoomableImage
        src={src}
        alt={alt}
        caption={alt || undefined}
        imgClassName={imgClassName}
        className={cn("zoomable-portrait", sizeClass[size])}
      />
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={unlocked ? alt : ""}
      className={imgClassName}
      decoding="async"
      loading="lazy"
      draggable={false}
    />
  )
}

/** Inline SVG mark for the cast graph when no raster is preferred at tiny size. */
export function CharacterPortraitNode({
  id,
  unlocked,
  portrait,
  silhouetteSrc = DEFAULT_SILHOUETTE_SRC,
  style = MASTER_PORTRAIT_STYLE,
  active = false,
  linked = false,
}: {
  id: string
  unlocked: boolean
  portrait?: CharacterPortrait
  silhouetteSrc?: string
  style?: PortraitStyle
  active?: boolean
  linked?: boolean
}) {
  const colors = portraitColors(portrait)
  const radius = active ? 30 : 26
  const gradId = `cast-grad-${id}`
  const imageHref =
    mediaUrl(
      unlocked && portrait?.imageSrc ? portrait.imageSrc : silhouetteSrc
    ) ?? silhouetteSrc

  if (portrait?.imageSrc || !unlocked) {
    const clipId = `cast-clip-${id}`
    return (
      <>
        <defs>
          <clipPath id={clipId}>
            <circle r={radius} />
          </clipPath>
        </defs>
        <circle
          r={radius + 1.5}
          fill="none"
          stroke={
            active ? style.paper : linked ? colors.glow : style.rim
          }
          strokeWidth={active ? 2.6 : 1.5}
          strokeDasharray={unlocked ? undefined : "3.5 3"}
        />
        <image
          href={imageHref}
          x={-radius}
          y={-radius}
          width={radius * 2}
          height={radius * 2}
          clipPath={`url(#${clipId})`}
          preserveAspectRatio="xMidYMid slice"
        />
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
          <stop offset="100%" stopColor={style.ink} />
        </radialGradient>
      </defs>
      <circle
        r={radius}
        fill={`url(#${gradId})`}
        stroke={
          active ? style.paper : linked ? colors.glow : style.rim
        }
        strokeWidth={active ? 2.6 : 1.6}
      />
      <g transform="translate(-12,-13)">
        <path
          d={MOTIF_PATHS[motif]}
          fill={style.paper}
          fillOpacity={0.94}
        />
      </g>
    </>
  )
}

/** Standalone circular / hero portrait for panels. */
export function CharacterPortraitMark(props: PortraitVisualProps) {
  if (props.portrait?.imageSrc || !props.unlocked) {
    return <CharacterPortraitImage {...props} />
  }

  // SVG fallback when image is missing
  return (
    <svg
      viewBox="-32 -32 64 64"
      className={cn(sizeClass[props.size ?? "md"], props.className)}
      aria-hidden
    >
      <CharacterPortraitNode
        id={props.id}
        unlocked={props.unlocked}
        portrait={props.portrait}
        silhouetteSrc={props.silhouetteSrc}
        style={props.style}
        active={props.active}
        linked={props.linked}
      />
      {!props.unlocked && (
        <g transform="translate(-12,-12)">
          <path d={LOCKED_SILHOUETTE_PATH} fill="rgba(215,203,182,0.38)" />
        </g>
      )}
    </svg>
  )
}
