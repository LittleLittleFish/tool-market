import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireRole } from '../../utils/http'
import { decorateOrderRow } from '../../utils/order-view'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT o.id, o.amount_cents, o.status, o.payment_channel, o.created_at, o.paid_at,
           o.product_id, o.product_resource_id, o.payment_batch_id, o.membership_plan_id,
           o.commission_rate_bps, o.platform_amount_cents, o.seller_amount_cents, o.seller_user_id,
           u.email as buyer_email,
           p.title as product_title,
           p.encrypted_resource_items,
           p.encrypted_pan_access, p.encrypted_pan_url, p.encrypted_pan_password, p.encrypted_pan_note,
           p.encrypted_source_url, p.encrypted_source_note,
           mp.title as plan_title
    FROM orders o
    JOIN users u ON o.buyer_id = u.id
    LEFT JOIN products p ON o.product_id = p.id
    LEFT JOIN membership_plans mp ON o.membership_plan_id = mp.id
    ORDER BY o.id DESC
    LIMIT 200
  `).all() as Array<Record<string, unknown>>

  return { orders: rows.map(row => decorateOrderRow(row, config.appCipherSecret)) }
})
