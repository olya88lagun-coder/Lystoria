import { afterEach, expect, test, vi } from "vitest"

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules() })

test("separate route module instances read the same local bookmark", async () => {
  vi.stubEnv("DATABASE_URL", "")
  const progressRoute = await import("./db")
  const bookmark = { kind: "chapter", index: 2, label: "Глава 2" }
  await progressRoute.sql(
    `INSERT INTO work_progress (viewer_sub, work_id, app_stage, bookmark, updated_at)
     VALUES ($1, $2, $3, $4::jsonb, NOW())`,
    ["test:route-reload", "master-and-margarita", "preview", JSON.stringify(bookmark)]
  )
  vi.resetModules()
  const aiRoute = await import("./db")
  const rows = await aiRoute.sql<{ bookmark: typeof bookmark }>(
    `SELECT bookmark FROM work_progress WHERE viewer_sub = $1 AND work_id = $2 AND app_stage = $3`,
    ["test:route-reload", "master-and-margarita", "preview"]
  )
  expect(rows[0]?.bookmark).toEqual(bookmark)
}, 30000)

test("email sessions survive route reloads and remain revoked after logout", async () => {
  vi.stubEnv("DATABASE_URL", "")
  const verifyRoute = await import("./auth/session")
  const { token } = await verifyRoute.createEmailSession("module-session@example.test")
  vi.resetModules()
  const meRoute = await import("./auth/session")
  expect(await meRoute.readEmailSessionFromToken(token)).toMatchObject({ email: "module-session@example.test" })
  expect(await meRoute.readEmailSessionFromToken("wrong-session-token")).toBeNull()
  await meRoute.revokeEmailSession(token)
  vi.resetModules()
  const afterLogout = await import("./auth/session")
  expect(await afterLogout.readEmailSessionFromToken(token)).toBeNull()
}, 30000)

test("shared database keeps bookmarks isolated by viewer and app stage", async () => {
  vi.stubEnv("DATABASE_URL", "")
  const progress = await import("./progress-server")
  await progress.saveServerBookmark("test:isolated-reader", "eugene-onegin", {kind:"chapter", index:8, label:"Глава 8"}, "preview")
  vi.resetModules()
  const ai = await import("./progress-server")
  expect(await ai.loadServerBookmark("test:isolated-reader", "eugene-onegin", "production")).toBeNull()
  expect(await ai.loadServerBookmark("test:another-reader", "eugene-onegin", "preview")).toBeNull()
  expect(await ai.loadServerBookmark("test:isolated-reader", "eugene-onegin", "preview")).toMatchObject({index:8})
  await ai.saveServerBookmark("test:isolated-reader", "eugene-onegin", {kind:"chapter",index:1,label:"Глава 1"}, "preview")
  vi.resetModules()
  const afterRollback = await import("./progress-server")
  expect(await afterRollback.loadServerBookmark("test:isolated-reader", "eugene-onegin", "preview")).toMatchObject({index:1})
}, 30000)
