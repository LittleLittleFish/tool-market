import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { decodeProductResources, findProductResource } from '../../utils/product-resources'

export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ productId?: number, productResourceId?: string, membershipPlanId?: number }>(event)
  const productId = body.productId != null ? Number(body.productId) : null
  const productResourceId = body.productResourceId?.trim() || null
  const membershipPlanId = body.membershipPlanId != null ? Number(body.membershipPlanId) : null

  if ((productId == null) === (membershipPlanId == null)) {
    throw createError({ statusCode: 400, statusMessage: '请指定 productId 或 membershipPlanId 之一' })
  }

  if (productId != null) {
    const p = db.prepare(`
      SELECT id, seller_user_id, price_cents, published, encrypted_resource_items,
             encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note,
             encrypted_source_url, encrypted_source_note
      FROM products WHERE id = ?
    `).get(productId) as {
      id: number
      seller_user_id: number
      price_cents: number
      published: number
      encrypted_resource_items: string | null
      encrypted_pan_access: string | null
      encrypted_pan_url: string | null
      encrypted_pan_password: string | null
      encrypted_pan_note: string | null
      encrypted_source_url: string | null
      encrypted_source_note: string | null
    } | undefined
    if (!p || !p.published) {
      throw createError({ statusCode: 404, statusMessage: '商品不可购买' })
    }

    let amountCents = p.price_cents
    let resourceOrderId: string | null = null
    if (productResourceId) {
      const resources = decodeProductResources(p, config.appCipherSecret)
      const resource = findProductResource(resources, productResourceId)
      if (!resource) {
        throw createError({ statusCode: 404, statusMessage: '资源项不存在' })
      }
      if (resource.price_cents < 1) {
        throw createError({ statusCode: 400, statusMessage: '该资源项尚未设置单独价格' })
      }
      amountCents = resource.price_cents
      resourceOrderId = resource.id
    }

    const result = db.prepare(`
      INSERT INTO orders (buyer_id, product_id, product_resource_id, amount_cents, status, seller_user_id)
      VALUES (?, ?, ?, ?, 'pending', ?) RETURNING id
    `).get(u.id, p.id, resourceOrderId, amountCents, p.seller_user_id) as { id: number }

    return { ok: true, orderId: result.id, amount_cents: amountCents }
  }

  const plan = db.prepare('SELECT id, price_cents FROM membership_plans WHERE id = ?').get(membershipPlanId!) as
    | { id: number, price_cents: number }
    | undefined
  if (!plan) {
    throw createError({ statusCode: 404, statusMessage: '会员计划不存在' })
  }

  const result = db.prepare(`
    INSERT INTO orders (buyer_id, membership_plan_id, amount_cents, status, seller_user_id)
    VALUES (?, ?, ?, 'pending', NULL) RETURNING id
  `).get(u.id, plan.id, plan.price_cents) as { id: number }

  return { ok: true, orderId: result.id, amount_cents: plan.price_cents }
})
