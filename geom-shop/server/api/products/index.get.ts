import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { getProductCoverImageUrl } from '../../utils/product-cover'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const rows = db.prepare(`
    SELECT id, title, description, price_cents, product_type, is_official, created_at
    FROM products WHERE published = 1 AND review_status = 'approved'
    ORDER BY id DESC
  `).all() as Array<{
    id: number
    title: string
    description: string
    price_cents: number
    product_type: string
    is_official: number
    created_at: string
  }>

  return {
    products: rows.map(r => ({
      ...r,
      is_official: Boolean(r.is_official),
      cover_image_url: getProductCoverImageUrl(r.description),
    })),
  }
})
