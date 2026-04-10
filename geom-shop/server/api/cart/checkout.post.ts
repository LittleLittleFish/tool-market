import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { decodeProductResources, findProductResource } from '../../utils/product-resources'

type CartCheckoutItem = {
  productId?: number
  productResourceId?: string | null
}

export default defineEventHandler(async (event) => {
  const user = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ items?: CartCheckoutItem[] }>(event)
  const items = Array.isArray(body.items) ? body.items : []
  if (!items.length) {
    throw createError({ statusCode: 400, statusMessage: '购物车为空' })
  }

  const normalizedItems = items.map((item) => {
    const productId = Number(item.productId)
    const productResourceId = item.productResourceId?.trim() || null
    if (!Number.isFinite(productId)) {
      throw createError({ statusCode: 400, statusMessage: '购物车项无效' })
    }
    return { productId, productResourceId }
  })

  const createBatch = db.transaction((cartItems: Array<{ productId: number, productResourceId: string | null }>) => {
    let totalAmount = 0
    const orderDrafts: Array<{
      productId: number
      productResourceId: string | null
      amountCents: number
      sellerUserId: number
    }> = []

    for (const item of cartItems) {
      const product = db.prepare(`
        SELECT id, seller_user_id, price_cents, published, encrypted_resource_items,
               encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note,
               encrypted_source_url, encrypted_source_note
        FROM products WHERE id = ?
      `).get(item.productId) as {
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

      if (!product || !product.published) {
        throw createError({ statusCode: 404, statusMessage: '购物车中包含不可购买的工具' })
      }

      let amountCents = product.price_cents
      let productResourceId: string | null = null

      if (item.productResourceId) {
        const resource = findProductResource(
          decodeProductResources(product, config.appCipherSecret),
          item.productResourceId,
        )
        if (!resource) {
          throw createError({ statusCode: 404, statusMessage: '购物车中的资源项不存在' })
        }
        if (resource.price_cents < 1) {
          throw createError({ statusCode: 400, statusMessage: '购物车中的资源项未设置价格' })
        }
        amountCents = resource.price_cents
        productResourceId = resource.id
      }

      totalAmount += amountCents
      orderDrafts.push({
        productId: product.id,
        productResourceId,
        amountCents,
        sellerUserId: product.seller_user_id,
      })
    }

    const batch = db.prepare(`
      INSERT INTO payment_batches (buyer_id, amount_cents, status)
      VALUES (?, ?, 'pending')
      RETURNING id
    `).get(user.id, totalAmount) as { id: number }

    for (const draft of orderDrafts) {
      db.prepare(`
        INSERT INTO orders (buyer_id, product_id, product_resource_id, payment_batch_id, amount_cents, status, seller_user_id)
        VALUES (?, ?, ?, ?, ?, 'pending', ?)
      `).run(user.id, draft.productId, draft.productResourceId, batch.id, draft.amountCents, draft.sellerUserId)
    }

    return {
      batchId: batch.id,
      amountCents: totalAmount,
      itemCount: orderDrafts.length,
    }
  })

  return {
    ok: true,
    ...createBatch(normalizedItems),
  }
})
