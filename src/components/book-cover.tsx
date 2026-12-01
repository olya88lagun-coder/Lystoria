import { cn } from "@/lib/utils"

export function BookCover({
  title,
  author,
  tone,
  className,
}: {
  title: string
  author?: string
  tone: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative aspect-[3/4] overflow-hidden rounded-[1.4rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.35)]",
        className
      )}
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br", tone)} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_35%)]" />
      <div className="absolute inset-y-0 left-0 w-3 bg-black/20" />
      <div className="absolute inset-0 flex flex-col justify-between p-5 text-[#f7f1e6]">
        {author ? (
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">
            {author}
          </p>
        ) : (
          <span />
        )}
        <h3 className="font-[family-name:var(--font-display)] text-2xl leading-tight">
          {title}
        </h3>
      </div>
    </div>
  )
}
