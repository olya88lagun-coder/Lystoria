import type { Metadata } from "next"
import { Manrope, Cormorant_Garamond, Literata } from "next/font/google"
import { Analytics } from "@/components/analytics"
import { AppShell } from "@/components/app-shell"
import { AccessProvider } from "@/lib/access-context"
import { StoreProvider } from "@/lib/store"
import "./globals.css"

const sans = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
})

const display = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
})

const reading = Literata({
  subsets: ["latin", "cyrillic"],
  variable: "--font-reading",
})

export const metadata: Metadata = {
  title: "Листория — спутник к книгам, фильмам и сериалам",
  description:
    "Листория — личный спутник после книги, фильма или сериала: закладка без спойлеров, собеседник, герои и дневник.",
  verification: {
    yandex: "02790126ab474cb6",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru">
      <body
        className={`${sans.variable} ${display.variable} ${reading.variable} font-[family-name:var(--font-sans)] antialiased`}
      >
        <StoreProvider>
          <AccessProvider>
            <Analytics />
            <AppShell>{children}</AppShell>
          </AccessProvider>
        </StoreProvider>
      </body>
    </html>
  )
}
