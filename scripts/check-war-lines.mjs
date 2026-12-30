// Optional online editorial check. No network calls in the app or during build.
import { readFile } from "node:fs/promises"
import assert from "node:assert/strict"

const files = [
  "texts/works/v09_003_360_Vojna_i_mir_Tom_pervyj.xml",
  "texts/works/v10_003_375_Vojna_i_mir_Tom_vtoroj.xml",
  "texts/works/v11_003_400_Vojna_i_mir_Tom_tretij.xml",
  "texts/works/v12_003_341_Vojna_i_mir_Tom_chetvertyj.xml"
]
const revision = "91b92a6b6fe77abbf2302e5654c02dc27ecfdb54"
const raw = await readFile(new URL("../src/lib/worlds/war-lines.ts", import.meta.url), "utf8")
const rows = [...raw.matchAll(/^  (\d+): (".*"),$/gm)]
assert.equal(rows.length, 361)
const scenes = await readFile(new URL("../src/lib/worlds/war-scenes.ts", import.meta.url), "utf8")
const extras = new Map([...scenes.matchAll(/^  (\d+): \{\n    person: .*\n    line: (".*"),$/gm)]
  .map(([, n, line]) => [Number(n), JSON.parse(line)]))
assert.equal(extras.size, 24)
let checkedScenes = 0
// XML typography varies across inline elements, page boundaries and stress marks.
// Match every letter, digit and punctuation mark, excluding editorial notes.
const compact = text => text.normalize("NFD").replace(/[\s\u0300\u0301]/g, "")
let position = 0
for (const [volume, file] of files.entries()) {
  const response = await fetch("https://raw.githubusercontent.com/tolstoydigital/TEI/" + revision + "/" + file)
  if (!response.ok) throw new Error(file + ": HTTP " + response.status)
  const segments = (await response.text()).split(/<div [^>]*?xml:id="(h\d{15,18})"[^>]*?>/)
  assert.equal((segments.length - 1) / 2, [65, 98, 96, 102][volume])
  for (let j = 1; j < segments.length; j += 2) {
    const chapter = segments[j + 1].replace(/<(note|ref|head|del)\b[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "")
    const [ , n, value] = rows[position++]
    assert.equal(+n, position)
    assert.ok(compact(chapter).includes(compact(JSON.parse(value))), "Chapter " + n + " / " + segments[j])
    const other = extras.get(position)
    if (other) {
      assert.ok(compact(chapter).includes(compact(other)), "Second scene in chapter " + n + " / " + segments[j])
      checkedScenes++
    }
  }
}
assert.equal(checkedScenes, extras.size)
console.log("Verified", checkedScenes, "additional scenes")
console.log("Verified", position, "chapter excerpts against TEI", revision)
