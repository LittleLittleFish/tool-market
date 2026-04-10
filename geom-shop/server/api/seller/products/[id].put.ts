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
    throw createError({ statusCode: 403, statusMessage: access.sellerStatus === 'pending' ? '卖家申请审核中，暂不能编辑工具' : '需要已审核通过的卖家身份' })
  }

  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: '无效 id' })
  }

  const product = db.prepare(
    'SELECT id, seller_user_id FROM products WHERE id = ?',
  ).get(id) as { id: number, seller_user_id: number } | undefined
  if (!product || (!u.roles.includes('admin') && product.seller_user_id !== u.id)) {
    throw createError({ statusCode: 404, statusMessage: '商品不存在' })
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

  const fields: string[] = []
  const vals: unknown[] = []
  const isAdmin = u.roles.includes('admin')
  let needsResubmitReview = false

  if (body.title != null) {
    fields.push('title = ?')
    vals.push(body.title.trim())
    if (!isAdmin) {
      needsResubmitReview = true
    }
  }
  if (body.description != null) {
    fields.push('description = ?')
    vals.push(body.description)
    if (!isAdmin) {
      needsResubmitReview = true
    }
  }
  if (body.price_cents != null) {
    fields.push('price_cents = ?')
    vals.push(Math.floor(Number(body.price_cents)))
    if (!isAdmin) {
      needsResubmitReview = true
    }
  }
  if (body.product_type != null) {
    fields.push('product_type = ?')
    vals.push(body.product_type)
    if (!isAdmin) {
      needsResubmitReview = true
    }
  }
  if (body.published != null) {
    fields.push('published = ?')
    vals.push(isAdmin ? (body.published ? 1 : 0) : 0)
  }
  if (body.is_official != null) {
    if (body.is_official && !u.roles.includes('admin')) {
      throw createError({ statusCode: 403, statusMessage: '仅管理员可标记官方商品' })
    }
    fields.push('is_official = ?')
    vals.push(body.is_official ? 1 : 0)
  }
  const hasLegacyResourceFields = body.panAccess != null || body.sourceUrl != null || body.sourceNote != null
  if (body.resources != null || hasLegacyResourceFields) {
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
      throw createError({ statusCode: 400, statusMessage: '至少保留一条工具资源' })
    }
    if (normalizedResources.some(item => item.price_cents < 1)) {
      throw createError({ statusCode: 400, statusMessage: '每条工具资源都必须设置单独价格' })
    }
    const encResources = encodeProductResources(normalizedResources, config.appCipherSecret)

    fields.push('encrypted_resource_items = ?')
    vals.push(encResources)
    fields.push('encrypted_pan_access = NULL')
    fields.push('encrypted_pan_url = NULL')
    fields.push('encrypted_pan_password = NULL')
    fields.push('encrypted_pan_note = NULL')
    fields.push('encrypted_source_url = NULL')
    fields.push('encrypted_source_note = NULL')
    if (!isAdmin) {
      needsResubmitReview = true
    }
  }

  if (!isAdmin && needsResubmitReview) {
    fields.push('review_status = ?')
    vals.push('pending')
    fields.push('review_note = NULL')
    fields.push('published = 0')
  }

  if (fields.length === 0) {
    return { ok: true }
  }

  fields.push('updated_at = datetime(\'now\')')
  vals.push(id)

  db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...vals)

  return { ok: true }
})
