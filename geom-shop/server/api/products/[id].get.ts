import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { decodeProductResources, summarizeProductResources } from '../../utils/product-resources'
import { getProductCoverImageUrl } from '../../utils/product-cover'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()
  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: '无效 id' })
  }

  const row = db.prepare(`
    SELECT id, title, description, price_cents, product_type, is_official, created_at,
           encrypted_resource_items,
           encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note,
           encrypted_source_url, encrypted_source_note
    FROM products WHERE id = ? AND published = 1 AND review_status = 'approved'
  `).get(id) as {
    id: number
    title: string
    description: string
    price_cents: number
    product_type: string
    is_official: number
    created_at: string
    encrypted_resource_items: string | null
    encrypted_pan_access: string | null
    encrypted_pan_url: string | null
    encrypted_pan_password: string | null
    encrypted_pan_note: string | null
    encrypted_source_url: string | null
    encrypted_source_note: string | null
  } | undefined

  if (!row) {
    throw createError({ statusCode: 404, statusMessage: '商品不存在' })
  }

  const resources = decodeProductResources(row, config.appCipherSecret)

  return {
    product: {
      id: row.id,
      title: row.title,
      description: row.description,
      price_cents: row.price_cents,
      cover_image_url: getProductCoverImageUrl(row.description),
      product_type: row.product_type,
      created_at: row.created_at,
      is_official: Boolean(row.is_official),
      resourceCount: resources.length,
      hasDeliveryResource: resources.length > 0,
      hasSourceResource: resources.some((item: { kind: string }) => item.kind === 'source'),
      resources: summarizeProductResources(resources),
    },
  }
})
