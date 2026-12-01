"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Library,
  BarChart3,
  Sparkles,
  Compass,
  CircleDollarSign,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore } from "@/lib/store"

const links = [
  { href: "/", label: "Полка", icon: Library },
  { href: "/catalog", label: "Каталог", icon: Compass },
  { href: "/plans", label: "Планы", icon: CircleDollarSign },
  { href: "/stats", label: "Вкус", icon: BarChart3 },
  { href: "/words", label: "Ритуал", icon: Sparkles },
]

function EchoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden
      fill="none"
    >
      <circle cx="20" cy="20" r="18" fill="#d4a05a" />
      <path
        d="M12 22c3.5-6 12.5-6 16 0"
        stroke="#10241c"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M14.5 18.5c2.6-4.2 8.4-4.2 11 0"
        stroke="#10241c"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M17 15.5c1.6-2.4 4.4-2.4 6 0"
        stroke="#10241c"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { state, ready } = useStore()
  const inWork = pathname.startsWith("/work/")

  return (
    <div className="relative min-h-screen text-foreground">
      {!inWork ? (
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden echo-atmosphere">
          <div className="echo-grain absolute inset-0" />
          <div className="echo-lamp absolute -left-28 top-16 h-80 w-80 rounded-full bg-[#d4a05a]/14 blur-3xl" />
          <div className="absolute bottom-[-10%] right-[-5%] h-[28rem] w-[28rem] rounded-full bg-[#2f6b57]/25 blur-3xl" />
        </div>
      ) : (
        <div className="pointer-events-none fixed inset-0 -z-10 bg-[#07140f]" />
      )}

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07140f]/65 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="group flex items-center gap-3">
            <EchoMark className="size-10 shadow-[0_10px_30px_rgba(212,160,90,0.28)] transition duration-500 group-hover:rotate-6" />
            <span className="leading-tight">
              <span className="font-[family-name:var(--font-display)] text-2xl tracking-tight text-[#f4efe4]">
                Эхо
              </span>
              <span className="block text-xs text-[#d7cbb6]/70">
                комната после впечатления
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
          inWork ? "max-w-5xl" : "max-w-6xl"
        )}
      >
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07140f]/92 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1 px-1 py-2">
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
