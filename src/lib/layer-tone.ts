import type { PlaceLayer } from "@/lib/types"

export type LayerTone = {
  badge: string
  label: string
  accent: string
}

const KNOWN: Record<string, LayerTone> = {
  moscow: {
    badge: "text-[#f0d7a8] border-[#d4a05a]/35 bg-[#d4a05a]/10",
    label: "Москва",
    accent: "#d4a05a",
  },
  pilate: {
    badge: "text-[#c5d5dd] border-[#9eb6c2]/35 bg-[#9eb6c2]/10",
    label: "Ершалаим",
    accent: "#9eb6c2",
  },
  plant: {
    badge: "text-[#d7e0c8] border-[#a7b88a]/35 bg-[#a7b88a]/12",
    label: "АЭС",
    accent: "#a7b88a",
  },
  pripyat: {
    badge: "text-[#c9d4dc] border-[#8fa3b0]/35 bg-[#8fa3b0]/12",
    label: "Припять",
    accent: "#8fa3b0",
  },
  power: {
    badge: "text-[#e0d2c2] border-[#b89a78]/35 bg-[#b89a78]/12",
    label: "Власть",
    accent: "#b89a78",
  },
}

export function layerTone(
  layer: PlaceLayer,
  labelOverride?: string
): LayerTone {
  const known = KNOWN[layer]
  if (known) {
    return labelOverride ? { ...known, label: labelOverride } : known
  }
  return {
    badge: "text-[#d7cbb6] border-white/20 bg-white/5",
    label: labelOverride ?? layer,
    accent: "#d7cbb6",
  }
}
