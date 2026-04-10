import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { requireUser } from '../../../utils/http'
import { getPublishAccess } from '../../../utils/publisher'
import { decodeProductResources } from '../../../utils/product-resources'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const access = getPublishAccess(db, u.roles, u.id)
  if (!access.canPublish) {
    throw createError({ statusCode: 403, statusMessage: access.sellerStatus === 'pending' ? '卖家申请审核中，暂不能编辑工具' : '需要已审核通过的卖家身份' })
  }

  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: '无效 id' })
  }

  const row = db.prepare(`
    SELECT id, seller_user_id, title, description, price_cents, product_type, published, is_official,
           encrypted_resource_items,
           encrypted_pan_access,
           encrypted_pan_url, encrypted_pan_password, encrypted_pan_note,
           encrypted_source_url, encrypted_source_note
    FROM products
    WHERE id = ?
  `).get(id) as
    | {
      id: number
      seller_user_id: number
      title: string
      description: string
      price_cents: number
      product_type: string
      published: number
      is_official: number
      encrypted_resource_items: string | null
      encrypted_pan_access: string | null
      encrypted_pan_url: string | null
      encrypted_pan_password: string | null
      encrypted_pan_note: string | null
      encrypted_source_url: string | null
      encrypted_source_note: string | null
    }
    | undefined

  if (!row || (!u.roles.includes('admin') && row.seller_user_id !== u.id)) {
    throw createError({ statusCode: 404, statusMessage: '商品不存在' })
  }

  const resources = decodeProductResources(row, config.appCipherSecret)

  return {
    product: {
      id: row.id,
      title: row.title,
      description: row.description,
      price_cents: row.price_cents,
      product_type: row.product_type,
      published: Boolean(row.published),
      is_official: Boolean(row.is_official),
      resources,
    },
  }
})
