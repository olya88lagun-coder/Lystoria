import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"

// Next ships sharp as its image dependency. Use that installed dependency explicitly.
const sharp = createRequire(import.meta.resolve("next/package.json"))("sharp")
const root = process.cwd()
const manifest = JSON.parse(await readFile(path.join(root, "docs/art/2026-12-12-school-literature-art-manifest.json"), "utf8"))
const files = {}
for (const asset of manifest.og) {
  const disk = path.resolve(root, asset.path)
  if (!disk.startsWith(path.resolve(root, "public/og") + path.sep)) throw new Error("Invalid OG path")
  const buffer = await readFile(disk)
  const meta = await sharp(buffer).metadata()
  const hash = createHash("sha256").update(buffer).digest("hex")
  if (meta.width !== 1200 || meta.height !== 630 || !buffer.length || hash !== asset.sha256 || asset.gate !== 0) {
    throw new Error(`${asset.work}: invalid OG dimensions, content hash or chapter gate`)
  }
  files[asset.work] = { path: asset.url, width: meta.width, height: meta.height, bytes: buffer.length, format: meta.format, sha256: hash, gate: 0 }
}
if (Object.keys(files).length !== 2) throw new Error("Expected both school editions in OG registry")
await writeFile(path.join(root, "public/og-files.json"), JSON.stringify({ generatedAt: new Date().toISOString(), source: process.env.CI ? "ci" : "local-build", files }, null, 2) + "\n")
console.log(`OG registry: ${Object.keys(files).length} verified images, 1200×630`)
