import sharp from "sharp"
import { mkdir } from "node:fs/promises"
import { existsSync } from "node:fs"
import { resolve } from "node:path"

const [id, source] = process.argv.slice(2)
if (!id || !/^[a-z0-9-]+$/.test(id) || !source) throw new Error("Expected author id and generated source path")
const destination = resolve("content/media/brand/authors", `${id}.webp`)
if (existsSync(destination)) throw new Error(`Portrait already exists: ${destination}`)
await mkdir(resolve("content/media/brand/authors"), { recursive: true })
const result = await sharp(source).resize(640, 800, { fit: "cover" }).webp({ quality: 85, effort: 6 }).toFile(destination)
console.log(JSON.stringify({ id, destination, width: result.width, height: result.height, bytes: result.size }))
