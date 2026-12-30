import { PersonalDiary } from "@/components/personal-diary"

export const metadata = { title: "Мой дневник · Листория", robots: { index: false, follow: false } }

export default function DiaryPage() {
  return <PersonalDiary />
}
