import type { Metadata } from "next"
import { HomeShelf } from "@/components/home-shelf"

export const metadata: Metadata = { title: "Моя комната — Листория" }

export default function RoomPage() {
  return <HomeShelf />
}
