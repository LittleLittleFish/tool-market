import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const sum = db.prepare(`
    SELECT COALESCE(SUM(seller_amount_cents), 0) as total_cents
    FROM orders WHERE seller_user_id = ? AND status = 'paid'
  `).get(u.id) as { total_cents: number }

  const recent = db.prepare(`
    SELECT id, amount_cents, seller_amount_cents, platform_amount_cents, commission_rate_bps, created_at, paid_at, product_id
    FROM orders
    WHERE seller_user_id = ? AND status = 'paid'
    ORDER BY id DESC
    LIMIT 50
  `).all(u.id) as Array<Record<string, unknown>>

  return { totalSellerCents: sum.total_cents, recentOrders: recent }
})
