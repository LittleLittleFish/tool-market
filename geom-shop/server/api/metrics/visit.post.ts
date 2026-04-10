import { getDb, initDatabase } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ path?: string }>(event)
  const path = String(body.path || '').trim()
  if (!path || path.startsWith('/api') || path.startsWith('/_nuxt')) {
    return { ok: true }
  }

  db.prepare('INSERT INTO site_visits (path, user_id) VALUES (?, ?)').run(
    path.slice(0, 200),
    event.context.user?.id ?? null,
  )

  return { ok: true }
})
