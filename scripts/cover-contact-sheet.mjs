import sharp from "sharp"
import { mkdir, readFile } from "node:fs/promises"
import { resolve } from "node:path"

const manifest = JSON.parse(await readFile(resolve("docs/art/2026-12-04-cover-prompts.json"), "utf8"))
const columns = 4
const width = 210
const height = 280
const cells = await Promise.all(manifest.prompts.map(async ({ id }, index) => ({
  input: await sharp(resolve("content/media/brand/covers", `${id}.webp`)).resize(width, height).toBuffer(),
  left: index % columns * width,
  top: Math.floor(index / columns) * height,
})))
await mkdir(resolve("outputs"), { recursive: true })
const destination = resolve("outputs/2026-12-04-covers-contact.webp")
await sharp({ create: { width: columns * width, height: Math.ceil(cells.length / columns) * height, channels: 3, background: "#12271e" } }).composite(cells).webp({ quality: 88 }).toFile(destination)
console.log(JSON.stringify({ destination, order: manifest.prompts.map(p => p.id) }))
