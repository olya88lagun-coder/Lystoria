import sharp from "sharp"
import { readFile, mkdir, stat } from "node:fs/promises"
import { existsSync } from "node:fs"
import { dirname } from "node:path"

const path = "docs/art/2026-12-04-inception-art-manifest.json"
const { assets } = JSON.parse(await readFile(path, "utf8"))
for (const asset of assets) {
  if (existsSync(asset.output)) throw new Error(`Refusing to overwrite ${asset.output}`)
  await mkdir(dirname(asset.output), { recursive: true })
  const portrait = asset.output.includes("/portraits/")
  const width = portrait ? 768 : asset.id === "header" ? 1600 : 1200
  const height = portrait ? 1024 : asset.id === "header" ? 900 : 900
  await sharp(asset.source).resize(width, height, { fit: "cover" }).webp({ quality: 86, effort: 6 }).toFile(asset.output)
  console.log(`${asset.id}: ${width}×${height}, ${(await stat(asset.output)).size} bytes`)
}

// Contact sheets for visual QA, never shown instead of the individual assets.
await mkdir("docs/art/reviews", { recursive: true })
for (const [name, selected, columns, tileWidth, tileHeight] of [
  ["portraits", assets.slice(0, 8), 4, 240, 320],
  ["places", assets.slice(8), 3, 400, 300],
]) {
  const rows = Math.ceil(selected.length / columns)
  const composites = await Promise.all(selected.map(async (asset, i) => ({
    input: await sharp(asset.output).resize(tileWidth, tileHeight, { fit: "contain", background: "#10281f" }).toBuffer(),
    top: Math.floor(i / columns) * tileHeight, left: (i % columns) * tileWidth,
  })))
  await sharp({ create: { width: columns * tileWidth, height: rows * tileHeight, channels: 3, background: "#10281f" } }).composite(composites).webp({ quality: 88 }).toFile(`docs/art/reviews/2026-12-04-inception-${name}.webp`)
}
