import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { decodeProductResources, findProductResource } from '../../utils/product-resources'

export default defineEventHandler((event) => {
  const user = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: '无效 id' })
  }

  const batch = db.prepare(`
    SELECT id, buyer_id, amount_cents, status, payment_channel, created_at, paid_at
    FROM payment_batches
    WHERE id = ?
  `).get(id) as {
    id: number
    buyer_id: number
    amount_cents: number
    status: string
    payment_channel: string | null
    created_at: string
    paid_at: string | null
  } | undefined

  if (!batch || batch.buyer_id !== user.id) {
    throw createError({ statusCode: 404, statusMessage: '支付单不存在' })
  }

  const rows = db.prepare(`
    SELECT o.id, o.amount_cents, o.status, o.product_id, o.product_resource_id,
           p.title as product_title, p.encrypted_resource_items,
           p.encrypted_pan_access, p.encrypted_pan_url, p.encrypted_pan_password, p.encrypted_pan_note,
           p.encrypted_source_url, p.encrypted_source_note
    FROM orders o
    LEFT JOIN products p ON o.product_id = p.id
    WHERE o.payment_batch_id = ?
    ORDER BY o.id ASC
  `).all(id) as Array<Record<string, unknown>>

  return {
    batch: {
      ...batch,
      items: rows.map((row) => {
        const productResourceId = String(row.product_resource_id || '')
        const productResource = productResourceId
          ? findProductResource(
              decodeProductResources(row as Parameters<typeof decodeProductResources>[0], config.appCipherSecret),
              productResourceId,
            )
          : null

        return {
          id: row.id,
          amount_cents: row.amount_cents,
          status: row.status,
          product_title: row.product_title,
          product_resource_label: productResource?.label || null,
        }
      }),
    },
  }
})
