import { cn } from "@/lib/utils"

/** Shared night-glass panel for work tabs and secondary blocks. */
export function EchoPanel({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "echo-panel relative overflow-hidden rounded-[2rem] border border-white/10 p-4 sm:p-6",
        className
      )}
    >
      <div aria-hidden className="echo-panel-sheen pointer-events-none absolute inset-0" />
      <div className="relative z-[1]">{children}</div>
    </div>
  )
}

export function EchoSectionTitle({
  title,
  subtitle,
  aside,
}: {
  title: string
  subtitle?: string
  aside?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[#f4efe4] sm:text-3xl">
          {title}
        </h3>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#d7cbb6]/75">{subtitle}</p>
        ) : null}
      </div>
      {aside}
    </div>
  )
}
