import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { decodeProductResources, type ProductResource } from '../../utils/product-resources'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()
  const secret = config.appCipherSecret

  type Ent = {
    productId: number
    title: string
    source: 'purchase' | 'membership'
    resources: ProductResource[]
  }

  const out: Ent[] = []
  const seen = new Set<number>()

  const purchased = db.prepare(`
    SELECT p.id as product_id, p.title, o.product_resource_id, p.encrypted_resource_items, p.encrypted_pan_access,
           p.encrypted_pan_url, p.encrypted_pan_password, p.encrypted_pan_note,
           p.encrypted_source_url, p.encrypted_source_note
    FROM orders o
    JOIN products p ON o.product_id = p.id
    WHERE o.buyer_id = ? AND o.status = 'paid'
  `).all(u.id) as Array<{
    product_id: number
    title: string
    product_resource_id: string | null
    encrypted_resource_items: string | null
    encrypted_pan_access: string | null
    encrypted_pan_url: string | null
    encrypted_pan_password: string | null
    encrypted_pan_note: string | null
    encrypted_source_url: string | null
    encrypted_source_note: string | null
  }>

  for (const row of purchased) {
    let resources = decodeProductResources(row, secret)
    if (row.product_resource_id) {
      resources = resources.filter(item => item.id === row.product_resource_id)
    }
    if (!resources.length) {
      continue
    }
    seen.add(row.product_id)
    out.push({
      productId: row.product_id,
      title: row.title,
      source: 'purchase',
      resources,
    })
  }

  const viaMembership = db.prepare(`
    SELECT DISTINCT p.id as product_id, p.title, p.encrypted_resource_items, p.encrypted_pan_access,
           p.encrypted_pan_url, p.encrypted_pan_password, p.encrypted_pan_note,
           p.encrypted_source_url, p.encrypted_source_note
    FROM membership_subscriptions ms
    JOIN membership_plan_products mpp ON ms.plan_id = mpp.plan_id
    JOIN products p ON mpp.product_id = p.id
    WHERE ms.user_id = ? AND datetime(ms.expires_at) > datetime('now')
  `).all(u.id) as Array<{
    product_id: number
    title: string
    encrypted_resource_items: string | null
    encrypted_pan_access: string | null
    encrypted_pan_url: string | null
    encrypted_pan_password: string | null
    encrypted_pan_note: string | null
    encrypted_source_url: string | null
    encrypted_source_note: string | null
  }>

  for (const row of viaMembership) {
    const resources = decodeProductResources(row, secret)
    if (seen.has(row.product_id) || !resources.length) {
      continue
    }
    out.push({
      productId: row.product_id,
      title: row.title,
      source: 'membership',
      resources,
    })
  }

  return { entitlements: out }
})
