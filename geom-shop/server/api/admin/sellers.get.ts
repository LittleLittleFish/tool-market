import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireRole } from '../../utils/http'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT sp.id, sp.user_id, sp.status, sp.display_name, sp.created_at, u.email
    FROM seller_profiles sp
    JOIN users u ON u.id = sp.user_id
    ORDER BY sp.id DESC
  `).all() as Array<Record<string, unknown>>

  return { sellers: rows }
})
