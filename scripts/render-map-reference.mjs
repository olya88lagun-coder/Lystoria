import fs from "node:fs"
import sharp from "sharp"
const geo = JSON.parse(fs.readFileSync("public/data/land.geojson", "utf8"))
const project = ([x, y]) =>
  `${(((x + 180) / 360) * 1000).toFixed(1)},${(((90 - y) / 180) * 500).toFixed(1)}`
const paths = geo.features
  .flatMap((feature) =>
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates
  )
  .map((polygon) =>
    polygon.map((ring) => "M" + ring.map(project).join("L") + "Z").join("")
  )
fs.mkdirSync("outputs/ui-review", { recursive: true })
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900" viewBox="0 0 1000 500"><rect width="1000" height="500" fill="#244b3c"/>${paths.map((d) => `<path fill="#dbc18d" d="${d}"/>`).join("")}</svg>`
await sharp(Buffer.from(svg))
  .png()
  .toFile("outputs/ui-review/map-reference.png")
