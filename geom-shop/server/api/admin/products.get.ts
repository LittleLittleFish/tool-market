import { getDb, initDatabase } from '../../utils/db'
import { requireRole } from '../../utils/http'
import { resolveDatabasePath } from '../../utils/paths'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT p.id, p.title, p.price_cents, p.product_type, p.review_status, p.review_note, p.published,
           p.is_official, p.created_at, p.updated_at,
           u.email as seller_email, COALESCE(sp.display_name, u.email) as seller_name
    FROM products p
    JOIN users u ON u.id = p.seller_user_id
    LEFT JOIN seller_profiles sp ON sp.user_id = p.seller_user_id
    ORDER BY CASE p.review_status WHEN 'pending' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END, p.id DESC
  `).all() as Array<Record<string, unknown>>

  return { products: rows }
})
