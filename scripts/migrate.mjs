import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import pg from "pg"

const url = process.env.DATABASE_URL?.trim() ?? ""
if (!url) {
  console.log("DATABASE_URL unset — skip migrate (local PGlite applies migrations on first query)")
  process.exit(0)
}

const client = new pg.Client({ connectionString: url })
await client.connect()
await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    id TEXT PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`)
const dir = path.join(process.cwd(), "migrations")
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()
for (const file of files) {
  const id = file
  const existing = await client.query("SELECT 1 FROM schema_migrations WHERE id = $1", [id])
  if (existing.rowCount) continue
  const sqlText = await readFile(path.join(dir, file), "utf8")
  await client.query("BEGIN")
  try {
    await client.query(sqlText)
    await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [id])
    await client.query("COMMIT")
    console.log("applied", id)
  } catch (error) {
    await client.query("ROLLBACK")
    throw error
  }
}
await client.end()
