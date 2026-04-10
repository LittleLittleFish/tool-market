import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT ms.id, ms.expires_at, ms.plan_id, mp.slug, mp.title
    FROM membership_subscriptions ms
    JOIN membership_plans mp ON ms.plan_id = mp.id
    WHERE ms.user_id = ? AND datetime(ms.expires_at) > datetime('now')
    ORDER BY ms.expires_at DESC
  `).all(u.id) as Array<Record<string, unknown>>

  return { subscriptions: rows }
})
