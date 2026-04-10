import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { requireUser } from '../../../utils/http'
import { getPublishAccess } from '../../../utils/publisher'
import { encodeProductResources, normalizeProductResources } from '../../../utils/product-resources'

export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const access = getPublishAccess(db, u.roles, u.id)
  if (!access.canPublish) {
    throw createError({ statusCode: 403, statusMessage: access.sellerStatus === 'pending' ? '卖家申请审核中，暂不能发布工具' : '需要已审核通过的卖家身份' })
  }

  const body = await readBody<{
    title?: string
    description?: string
    price_cents?: number
    product_type?: string
    resources?: Array<{
      kind?: string
      label?: string
      access?: string
    }>
    panAccess?: string
    sourceUrl?: string
    sourceNote?: string
    published?: boolean
    is_official?: boolean
  }>(event)

  if (!body.title?.trim()) {
    throw createError({ statusCode: 400, statusMessage: '请填写标题' })
  }
  const price = Number(body.price_cents)
  if (!Number.isFinite(price) || price < 1) {
    throw createError({ statusCode: 400, statusMessage: '价格无效（分）' })
  }

  const onlyAdminOfficial = u.roles.includes('admin') ? true : Boolean(body.is_official)
  if (onlyAdminOfficial && !u.roles.includes('admin')) {
    throw createError({ statusCode: 403, statusMessage: '仅管理员可标记官方商品' })
  }
  const resourceDrafts = body.resources ?? [
    body.panAccess?.trim()
      ? { kind: 'binary', label: '网盘资源', access: body.panAccess.trim() }
      : null,
    (body.sourceUrl?.trim() || body.sourceNote?.trim())
      ? {
          kind: 'source',
          label: body.sourceNote?.trim() || '源码',
          access: [body.sourceNote?.trim(), body.sourceUrl?.trim()].filter(Boolean).join('\n'),
        }
      : null,
  ]
  const normalizedResources = normalizeProductResources(resourceDrafts)

  if (!normalizedResources.length) {
    throw createError({ statusCode: 400, statusMessage: '至少添加一条工具资源' })
  }
  if (normalizedResources.some(item => item.price_cents < 1)) {
    throw createError({ statusCode: 400, statusMessage: '每条工具资源都必须设置单独价格' })
  }

  const secret = config.appCipherSecret
  const encResources = encodeProductResources(normalizedResources, secret)

  const isAdmin = u.roles.includes('admin')
  const reviewStatus = isAdmin ? 'approved' : 'pending'
  const published = isAdmin ? (body.published ? 1 : 0) : 0

  const result = db.prepare(`
    INSERT INTO products (seller_user_id, title, description, price_cents, product_type, published, review_status, is_official, encrypted_resource_items, encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note, encrypted_source_url, encrypted_source_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL) RETURNING id
  `).get(
    u.id,
    body.title.trim(),
    body.description ?? '',
    Math.floor(price),
    body.product_type === 'tutorial' || body.product_type === 'bundle' ? body.product_type : 'tool',
    published,
    reviewStatus,
    onlyAdminOfficial ? 1 : 0,
    encResources,
  ) as { id: number }

  return { ok: true, id: result.id }
})
