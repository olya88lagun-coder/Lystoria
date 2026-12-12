import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { PGlite } from "@electric-sql/pglite"
import pg from "pg"

const databaseUrl = process.env.DATABASE_URL?.trim() ?? ""
let pool: pg.Pool | undefined
// Next bundles route handlers separately and reloads modules during development.
// All handlers in this process must share the same local database. PostgreSQL
// remains the storage backend whenever DATABASE_URL is configured.
const runtime = globalThis as typeof globalThis & {
  __lystoriaLocalDatabase?: Promise<PGlite>
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  if (databaseUrl !== "") {
    pool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
    return (await pool.query(text, params)).rows as T[]
  }
  runtime.__lystoriaLocalDatabase ??= startLocal().catch((error: unknown) => {
    runtime.__lystoriaLocalDatabase = undefined
    throw error
  })
  const db = await runtime.__lystoriaLocalDatabase
  // Re-check pending migrations on a long-lived Next process that booted
  // before newer SQL files existed.
  await applyPendingMigrations(db)
  return (await db.query<T>(text, params)).rows
}

async function startLocal(): Promise<PGlite> {
  const db = new PGlite()
  await applyPendingMigrations(db)
  return db
}

async function applyPendingMigrations(db: PGlite): Promise<void> {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const dir = path.join(process.cwd(), "migrations")
  const files = (await readdir(dir).catch(() => []))
    .filter((file) => file.endsWith(".sql"))
    .sort()

  const applied = await db.query<{ id: string }>(
    "SELECT id FROM schema_migrations"
  )
  const appliedIds = new Set(applied.rows.map((row) => row.id))

  for (const file of files) {
    if (appliedIds.has(file)) continue
    const sqlText = await readFile(path.join(dir, file), "utf8")
    await db.exec(sqlText)
    await db.query("INSERT INTO schema_migrations (id) VALUES ($1)", [file])
  }
}
