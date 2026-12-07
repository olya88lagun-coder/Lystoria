import { createHash } from "node:crypto"
import { readFile, mkdir, stat, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import { dirname } from "node:path"
import sharp from "sharp"

// Extract the supplied ZIP into outputs/prestige-art-import before running.
const sourceDir = "outputs/prestige-art-import"
const manifestPath = "docs/art/2026-12-07-prestige-art-manifest.json"
const definitions = [
  { number: 1, id: "header", source: "PRE-01-header.png", label: "Шапка: вид из-за кулис на старый театр", kind: "header", spoiler: "before-viewing", sourceWidth: 1672, sourceHeight: 941, width: 1600, height: 900 },
  { number: 2, id: "angier", source: "PRE-02-angier.png", label: "Роберт Энжиер", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 3, id: "borden", source: "PRE-03-borden.png", label: "Альфред Борден", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 4, id: "cutter", source: "PRE-04-cutter.png", label: "Джон Каттер", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 5, id: "olivia", source: "PRE-05-olivia.png", label: "Оливия Уэнскомб", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 6, id: "sarah", source: "PRE-06-sarah.png", label: "Сара Борден", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 7, id: "julia", source: "PRE-07-julia.png", label: "Джулия Маккалоу", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 8, id: "tesla", source: "PRE-08-tesla.png", label: "Никола Тесла", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 9, id: "alley", source: "PRE-09-alley.png", label: "Мистер Элли", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 10, id: "fallon", source: "PRE-10-fallon.png", label: "Фэллон", kind: "portrait", spoiler: "after-full-viewing", sourceWidth: 1086, sourceHeight: 1448, width: 768, height: 1024 },
  { number: 11, id: "workshop", source: "PRE-11-workshop.png", label: "Мастерская сценических механизмов", kind: "place", spoiler: "after-full-viewing", sourceWidth: 1448, sourceHeight: 1086, width: 1200, height: 900 },
  { number: 12, id: "stage", source: "PRE-12-stage.png", label: "Театральная сцена с двумя дверями", kind: "place", spoiler: "after-full-viewing", sourceWidth: 1448, sourceHeight: 1086, width: 1200, height: 900 },
  { number: 13, id: "tesla-lab", source: "PRE-13-tesla-lab.png", label: "Лаборатория Теслы", kind: "place", spoiler: "after-full-viewing", sourceWidth: 1448, sourceHeight: 1086, width: 1200, height: 900 },
  { number: 14, id: "borden-home", source: "PRE-14-borden-home.png", label: "Дом Сары и Бордена", kind: "place", spoiler: "after-full-viewing", sourceWidth: 1448, sourceHeight: 1086, width: 1200, height: 900 },
  { number: 15, id: "water-tank", source: "PRE-15-water-tank.png", label: "Помещение под сценой с резервуаром", kind: "place", spoiler: "analysis-after-full-viewing", sourceWidth: 1448, sourceHeight: 1086, width: 1200, height: 900 },
]

const assets = []
for (const item of definitions) {
  const sourcePath = `${sourceDir}/${item.source}`
  const output = item.kind === "portrait"
    ? `content/media/portraits/the-prestige/${item.id}.webp`
    : `content/media/places/the-prestige/${item.id === "header" ? "header" : item.id}.webp`
  if (existsSync(output)) throw new Error(`Refusing to overwrite ${output}`)
  const input = await readFile(sourcePath)
  const image = sharp(input)
  const metadata = await image.metadata()
  if (metadata.width !== item.sourceWidth || metadata.height !== item.sourceHeight) {
    throw new Error(`${item.source}: unexpected source dimensions ${metadata.width}x${metadata.height}`)
  }
  if (!metadata.width || !metadata.height) throw new Error(`${item.source}: missing dimensions`)
  await mkdir(dirname(output), { recursive: true })
  await image
    .resize(item.width, item.height, { fit: "cover" })
    .webp({ quality: 86, effort: 6 })
    .toFile(output)
  const converted = await readFile(output)
  const convertedMeta = await sharp(converted).metadata()
  assets.push({
    number: item.number,
    id: item.id,
    label: item.label,
    kind: item.kind,
    spoiler: item.spoiler,
    source: item.source,
    sourceSha256: createHash("sha256").update(input).digest("hex"),
    sourceWidth: metadata.width,
    sourceHeight: metadata.height,
    output,
    width: convertedMeta.width,
    height: convertedMeta.height,
    bytes: (await stat(output)).size,
    sha256: createHash("sha256").update(converted).digest("hex"),
  })
}

await mkdir(dirname(manifestPath), { recursive: true })
await writeFile(manifestPath, `${JSON.stringify({
  sourceArchive: "outputs/prestige-15-illustrations.zip",
  origin: "User supplied illustrations; original PNG archive preserved",
  processing: "Resize and WebP quality 86 encoding only; no generative edits",
  displayPolicy: "PRE-01 before viewing; PRE-02–PRE-14 after full viewing; PRE-15 only in the post-view analysis",
  assets,
}, null, 2)}\n`)

await mkdir("docs/art/reviews", { recursive: true })
for (const [name, selected, columns, tileWidth, tileHeight] of [
  ["portraits", assets.filter((asset) => asset.kind === "portrait"), 3, 256, 341],
  ["places", assets.filter((asset) => asset.kind === "place"), 2, 400, 300],
]) {
  const rows = Math.ceil(selected.length / columns)
  const composites = await Promise.all(selected.map(async (asset, index) => ({
    input: await sharp(asset.output).resize(tileWidth, tileHeight, { fit: "contain", background: "#10281f" }).toBuffer(),
    top: Math.floor(index / columns) * tileHeight,
    left: (index % columns) * tileWidth,
  })))
  await sharp({
    create: { width: columns * tileWidth, height: rows * tileHeight, channels: 3, background: "#10281f" },
  }).composite(composites).webp({ quality: 88 }).toFile(`docs/art/reviews/2026-12-07-prestige-${name}.webp`)
}

console.log(`${assets.length} images processed; ${assets.reduce((sum, asset) => sum + asset.bytes, 0)} bytes total`)
