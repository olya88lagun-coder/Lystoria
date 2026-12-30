"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpen,
  Compass,
  Feather,
  Gamepad2,
  House,
  Map,
  NotebookPen,
  UsersRound,
} from "lucide-react"
import { WorkAtmosphere } from "./story-atmosphere"
import { getWork } from "@/lib/works"
import { AuthControls, SignInProvider } from "@/components/auth-controls"
import { BRAND_MASCOT_SMALL_SRC } from "@/lib/brand"
import { mediaUrl } from "@/lib/media-url"
import { useStore } from "@/lib/store"

const links = [
  { href: "/catalog", label: "Каталог", icon: Compass },
  { href: "/games", label: "Игровая", icon: Gamepad2 },
  { href: "/together", label: "Вместе", icon: UsersRound },
  { href: "/room", label: "Моя комната", icon: House },
]

const personalLinks = [
  { href: "/room", label: "Моя полка", icon: BookOpen },
  { href: "/diary", label: "Дневник", icon: NotebookPen },
  { href: "/journeys", label: "Мой атлас", icon: Map },
  { href: "/stats", label: "Мой вкус", icon: Compass },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { ready, state } = useStore()
  const currentWork = pathname.startsWith("/work/") ? getWork(pathname.split("/")[2]) : undefined
  const personal = pathname === "/passport" || personalLinks.some(link => pathname === link.href)
  const illustrated =
    pathname === "/" ||
    pathname === "/room" ||
    pathname === "/about" ||
    pathname === "/catalog" ||
    pathname.startsWith("/catalog/") ||
    pathname === "/journeys" ||
    pathname === "/passport" ||
    pathname === "/games" ||
    pathname.startsWith("/together") ||
    pathname === "/diary" ||
    pathname === "/stats" ||
    pathname.startsWith("/work/")
  function active(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`) ||
      (href === "/catalog" && pathname.startsWith("/work/")) ||
      (href === "/room" && personal) ||
      (href === "/games" && pathname === "/words")
  }
  return (
    <SignInProvider>
    <div
      className={`listoria-app ${illustrated ? "illustrated-app" : "legacy-app"} ${pathname === "/catalog" || pathname.startsWith("/catalog/") ? "catalog-app" : ""}`}
    >
      <a href="#main-content" className="skip-link">
        К содержимому
      </a>
      <header className="story-header">
        <Link
          href="/"
          className="story-brand"
          aria-label="Листория — на главную"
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
        <div className="story-header-actions">
          {currentWork && <WorkAtmosphere work={currentWork} />}
          <AuthControls />
          <Link
            href="/stats"
            className="story-profile"
            aria-label="Мой вкус"
            title={
              ready
                ? `${state.sparks} искр · серия ${state.streak.count}`
                : "Мой вкус"
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(BRAND_MASCOT_SMALL_SRC)!} alt="" />
            <span>Мой вкус</span>
          </Link>
        </div>
      </header>
      {personal && <nav className="personal-nav" aria-label="Моя комната — разделы">
        {personalLinks.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={pathname === href || (pathname === "/passport" && href === "/journeys") ? "page" : undefined}><Icon size={17} aria-hidden="true" />{label}</Link>)}
      </nav>}
      <main
        id="main-content"
        className={illustrated ? "story-main" : "legacy-main"}
      >
        {children}
      </main>
      <footer className="story-footer">
        <div><Link href="/" className="story-footer-brand">Листория</Link><p>Книги, фильмы, сериалы — и то, что остаётся с вами.</p></div>
        <nav aria-label="О Листории"><Link href="/about">Как устроена Листория</Link><Link href="/catalog">Каталог</Link><Link href="/room">Моя комната</Link></nav>
      </footer>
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
    </SignInProvider>
  )
}
