import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireRole } from '../../utils/http'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT le.*, o.buyer_id, o.amount_cents as order_amount
    FROM ledger_entries le
    JOIN orders o ON le.order_id = o.id
    ORDER BY le.id DESC
    LIMIT 500
  `).all() as Array<Record<string, unknown>>

  return { ledger: rows }
})
