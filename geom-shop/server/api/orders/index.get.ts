import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { decorateOrderRow } from '../../utils/order-view'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT o.id, o.amount_cents, o.status, o.payment_channel, o.created_at, o.paid_at,
           o.product_id, o.product_resource_id, o.payment_batch_id, o.membership_plan_id,
           p.title as product_title, p.description, p.is_official, p.encrypted_resource_items,
           p.encrypted_pan_access, p.encrypted_pan_url, p.encrypted_pan_password, p.encrypted_pan_note,
           p.encrypted_source_url, p.encrypted_source_note,
           mp.title as plan_title, mp.slug as plan_slug,
           pb.status as payment_batch_status
    FROM orders o
    LEFT JOIN products p ON o.product_id = p.id
    LEFT JOIN membership_plans mp ON o.membership_plan_id = mp.id
    LEFT JOIN payment_batches pb ON o.payment_batch_id = pb.id
    WHERE o.buyer_id = ?
    ORDER BY o.id DESC
  `).all(u.id) as Array<Record<string, unknown>>

  return {
    orders: rows.map(row => decorateOrderRow(row, config.appCipherSecret)),
  }
})
