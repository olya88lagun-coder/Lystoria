export const masterSections = [
  { id: "about", label: "О книге" },
  { id: "world", label: "Мир книги" },
  { id: "discuss", label: "Обсудить" },
  { id: "records", label: "Мои записи" },
] as const
export type MasterSection = typeof masterSections[number]["id"]

/** Preserve incoming links from room, cast, catalog and older versions. */
export function resolveMasterSection(tab?: string): MasterSection {
  if (tab === "cast" || tab === "atlas") return "world"
  if (tab === "companion" || tab === "confusion" || tab === "practice") return "discuss"
  if (tab === "diary" || tab === "dossier") return "records"
  return masterSections.find(section => section.id === tab)?.id ?? "about"
}
