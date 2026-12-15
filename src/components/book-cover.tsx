import { mediaUrl } from "@/lib/media-url"
import { cn } from "@/lib/utils"
import { ZoomableImage } from "./zoomable-image"

export function BookCover({
  title,
  author,
  tone,
  coverSrc,
  className,
  compact = false,
  zoomable = false,
}: {
  title: string
  author?: string
  tone: string
  coverSrc?: string
  className?: string
  /** Smaller type and padding for dense grids (catalog). */
  compact?: boolean
  /** Allow enlarging the cover art (avoid inside links/buttons). */
  zoomable?: boolean
}) {
  const illustrated = coverSrc?.startsWith("/brand/covers/") ?? false
  const coverUrl = coverSrc ? mediaUrl(coverSrc) ?? coverSrc : undefined
  return (
    <div
      className={cn(
        "relative aspect-[3/4] overflow-hidden border border-white/12 shadow-[0_22px_55px_rgba(0,0,0,0.4)]",
        compact
          ? "rounded-2xl shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
          : "rounded-[1.35rem]",
        className
      )}
    >
      {coverUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coverUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            decoding="async"
            loading="lazy"
            draggable={false}
          />
          <div
            className={
              illustrated
                ? "absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent pointer-events-none"
                : "absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25 pointer-events-none"
            }
          />
          {zoomable ? (
            <ZoomableImage
              src={coverUrl}
              alt={`Обложка: ${title}`}
              caption={title}
              className="book-cover-zoom"
              imgClassName="sr-only"
            />
          ) : null}
        </>
      ) : (
        <>
          <div className={cn("absolute inset-0 bg-gradient-to-br", tone)} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_16%,rgba(244,239,228,0.22),transparent_34%)]" />
          <div className="absolute inset-0 opacity-[0.14] mix-blend-soft-light [background-image:url('data:image/svg+xml,%3Csvg viewBox=%270 0 160 160%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%270.55%27/%3E%3C/svg%3E')]" />
        </>
      )}
      <div className="absolute inset-y-0 left-0 w-[0.7rem] bg-gradient-to-r from-black/35 to-transparent" />
      <div className="absolute inset-y-3 left-[0.7rem] w-px bg-white/15" />
      <div
        className={cn(
          "absolute inset-0 flex flex-col justify-between text-[#f7f1e6]",
          illustrated && "justify-start gap-2 text-center",
          compact ? "p-3" : "p-5"
        )}
      >
        {author ? (
          <p
            className={cn(
              "uppercase tracking-[0.22em] text-[#fff6e4] drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)]",
              compact ? "text-[9px] tracking-[0.16em] font-semibold" : "text-[11px] font-semibold"
            )}
          >
            {author}
          </p>
        ) : (
          <span />
        )}
        <h3
          className={cn(
            "font-[family-name:var(--font-display)] font-bold leading-[1.15] text-[#fff8ea] drop-shadow-[0_2px_14px_rgba(0,0,0,0.95)]",
            compact ? "text-base sm:text-lg" : "text-2xl"
          )}
        >
          {title}
        </h3>
      </div>
    </div>
  )
}
