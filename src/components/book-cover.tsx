import { mediaUrl } from "@/lib/media-url"
import { cn } from "@/lib/utils"

export function BookCover({
  title,
  author,
  tone,
  coverSrc,
  className,
}: {
  title: string
  author?: string
  tone: string
  coverSrc?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative aspect-[3/4] overflow-hidden rounded-[1.35rem] border border-white/12 shadow-[0_22px_55px_rgba(0,0,0,0.4)]",
        className
      )}
    >
      {coverSrc ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaUrl(coverSrc) ?? coverSrc}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            decoding="async"
            loading="lazy"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/10" />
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
      {!coverSrc ? (
        <div className="absolute inset-0 flex flex-col justify-between p-5 text-[#f7f1e6]">
          {author ? (
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/75 drop-shadow">
              {author}
            </p>
          ) : (
            <span />
          )}
          <h3 className="font-[family-name:var(--font-display)] text-2xl leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]">
            {title}
          </h3>
        </div>
      ) : (
        <span className="sr-only">
          {title}
          {author ? ` — ${author}` : ""}
        </span>
      )}
    </div>
  )
}
