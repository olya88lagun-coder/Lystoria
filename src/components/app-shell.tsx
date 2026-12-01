"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, Library, Sparkles, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"

const links = [
  { href: "/", label: "Полка", icon: Library },
  { href: "/words", label: "Слова", icon: Sparkles },
  { href: "/stats", label: "Вкус", icon: BarChart3 },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { state, ready } = useStore()
  const reading = pathname.startsWith("/book/")

  return (
    <div className="min-h-screen text-foreground">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,160,90,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(26,74,62,0.55),_transparent_50%),linear-gradient(160deg,#07140f_0%,#10241c_45%,#1a3328_100%)]" />
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#d4a05a]/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#2f6b57]/20 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07140f]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#d4a05a] text-[#10241c] shadow-[0_10px_30px_rgba(212,160,90,0.25)] transition duration-500 group-hover:rotate-3">
              <BookOpen className="size-5" />
            </span>
            <span className="leading-tight">
              <span className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[#f4efe4]">
                Эхо
              </span>
              <span className="block text-xs text-[#d7cbb6]/70">
                личный книжный мир
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 md:flex">
            {links.map((link) => {
              const Icon = link.icon
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition",
                    active
                      ? "bg-[#f4efe4] text-[#10241c]"
                      : "text-[#d7cbb6]/80 hover:bg-white/5 hover:text-[#f4efe4]"
                  )}
                >
                  <Icon className="size-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3 text-sm text-[#d7cbb6]">
            <span className="rounded-full border border-[#d4a05a]/30 bg-[#d4a05a]/10 px-3 py-1 text-[#f0d7a8]">
              {ready ? `${state.sparks} искр` : "…"}
            </span>
            <span className="hidden sm:inline">
              серия {ready ? state.streak.count : "—"}
            </span>
          </div>
        </div>
      </header>

      <main
        className={cn(
          "mx-auto px-4 py-6 sm:px-6",
          reading ? "max-w-5xl" : "max-w-6xl"
        )}
      >
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07140f]/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 py-2">
          {links.map((link) => {
            const Icon = link.icon
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-xs",
                  active ? "bg-white/10 text-[#f4efe4]" : "text-[#d7cbb6]/70"
                )}
              >
                <Icon className="size-4" />
                {link.label}
              </Link>
            )
          })}
        </div>
      </nav>
      <div className="h-20 md:hidden" />
    </div>
  )
}
