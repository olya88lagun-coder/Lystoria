"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

type MetrikaFunction = ((...args: unknown[]) => void) & { a?: unknown[][] }

declare global {
  interface Window {
    ym?: MetrikaFunction
    __lystoriaMetrikaInitialized?: boolean
  }
}

const COUNTER_ID = 114920387
const PRIVATE_PREFIXES = ["/api/", "/room/", "/diary/", "/stats/", "/plans/"]

export function Analytics() {
  const pathname = usePathname()

  useEffect(() => {
    if (!window.ym) {
      const ym: MetrikaFunction = (...args) => {
        ym.a?.push(args)
      }
      ym.a = []
      window.ym = ym
    }

    if (!window.__lystoriaMetrikaInitialized) {
      window.__lystoriaMetrikaInitialized = true
      window.ym(COUNTER_ID, "init", {
        clickmap: false,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: false,
      })

      if (!document.getElementById("yandex-metrika-script")) {
        const script = document.createElement("script")
        script.id = "yandex-metrika-script"
        script.async = true
        script.src = `https://mc.yandex.ru/metrika/tag.js?id=${COUNTER_ID}`
        document.head.append(script)
      }
    }

    if (PRIVATE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return

    const url = `${window.location.origin}${pathname}`
    window.ym(COUNTER_ID, "hit", url, { title: document.title })
  }, [pathname])

  return null
}
