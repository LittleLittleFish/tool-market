import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { requireUser } from '../../../utils/http'
import { getPublishAccess } from '../../../utils/publisher'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const access = getPublishAccess(db, u.roles, u.id)
  if (!access.canPublish) {
    throw createError({ statusCode: 403, statusMessage: access.sellerStatus === 'pending' ? '卖家申请审核中，暂不能查看发布后台' : '需要已审核通过的卖家身份' })
  }

  const rows = db.prepare(`
    SELECT id, title, description, price_cents, product_type, published, review_status, review_note, is_official, created_at, updated_at
    FROM products WHERE seller_user_id = ?
    ORDER BY id DESC
  `).all(u.id) as Array<Record<string, unknown>>

  return { products: rows.map(r => ({ ...r, is_official: Boolean(r.is_official), published: Boolean(r.published) })) }
})
