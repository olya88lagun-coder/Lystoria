"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  Compass,
  Feather,
  Gamepad2,
  Map,
  NotebookPen,
} from "lucide-react"
import { BRAND_MASCOT_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"

const links = [
  { href: "/", label: "Комната", icon: BookOpen },
  { href: "/catalog", label: "Миры", icon: Compass },
  { href: "/journeys", label: "Путешествия", icon: Map },
  { href: "/games", label: "Игровая", icon: Gamepad2 },
  { href: "/diary", label: "Дневник", icon: NotebookPen },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { ready, state } = useStore()
  const illustrated =
    pathname === "/" ||
    pathname === "/journeys" ||
    pathname === "/games" ||
    pathname === "/diary" ||
    pathname.startsWith("/work/")
  function active(href: string) {
    return href === "/"
      ? pathname === "/"
      : pathname.startsWith(href) ||
          (href === "/catalog" && pathname.startsWith("/work/"))
  }
  return (
    <div
      className={`listoria-app ${illustrated ? "illustrated-app" : "legacy-app"}`}
    >
      <a href="#main-content" className="skip-link">
        К содержимому
      </a>
      <header className="story-header">
        <Link
          href="/"
          className="story-brand"
          aria-label="Листория — в комнату"
        >
          <Feather aria-hidden="true" />
          <span>Листория</span>
        </Link>
        <nav className="story-nav" aria-label="Главная навигация">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/stats"
          className="story-profile"
          aria-label="Мой читательский вкус"
          title={
            ready
              ? `${state.sparks} искр · серия ${state.streak.count}`
              : "Мой вкус"
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(BRAND_MASCOT_SRC)!} alt="" />
          <span>Мой вкус</span>
        </Link>
      </header>
      <main
        id="main-content"
        className={illustrated ? "story-main" : "legacy-main"}
      >
        {children}
      </main>
      <nav className="story-mobile-nav" aria-label="Мобильная навигация">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
