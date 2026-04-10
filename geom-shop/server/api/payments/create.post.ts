import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { getPaymentProvider } from '../../payments'
import type { PaymentChannel } from '../../payments'

export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ orderId?: number, batchId?: number, channel?: PaymentChannel }>(event)
  const orderId = Number(body.orderId)
  const batchId = Number(body.batchId)
  const channel = body.channel ?? 'mock'
  if (Number.isFinite(orderId) === Number.isFinite(batchId)) {
    throw createError({ statusCode: 400, statusMessage: '请指定 orderId 或 batchId 之一' })
  }

  let subject = ''
  let amountCents = 0
  let referenceType: 'order' | 'batch' = 'order'
  let referenceId = 0

  if (Number.isFinite(orderId)) {
    const order = db.prepare(`
      SELECT id, buyer_id, amount_cents, status, product_id, membership_plan_id FROM orders WHERE id = ?
    `).get(orderId) as {
      id: number
      buyer_id: number
      amount_cents: number
      status: string
      product_id: number | null
      membership_plan_id: number | null
    } | undefined

    if (!order || order.buyer_id !== u.id) {
      throw createError({ statusCode: 404, statusMessage: '订单不存在' })
    }
    if (order.status !== 'pending') {
      throw createError({ statusCode: 400, statusMessage: '订单状态不可支付' })
    }

    subject = `订单 #${orderId}`
    amountCents = order.amount_cents
    referenceType = 'order'
    referenceId = orderId

    if (order.product_id) {
      const t = db.prepare('SELECT title FROM products WHERE id = ?').get(order.product_id) as { title: string } | undefined
      subject = t?.title ?? subject
    }
    else if (order.membership_plan_id) {
      const t = db.prepare('SELECT title FROM membership_plans WHERE id = ?').get(order.membership_plan_id) as { title: string } | undefined
      subject = t?.title ?? '会员'
    }
  }
  else {
    const batch = db.prepare(`
      SELECT id, buyer_id, amount_cents, status FROM payment_batches WHERE id = ?
    `).get(batchId) as {
      id: number
      buyer_id: number
      amount_cents: number
      status: string
    } | undefined

    if (!batch || batch.buyer_id !== u.id) {
      throw createError({ statusCode: 404, statusMessage: '支付单不存在' })
    }
    if (batch.status !== 'pending') {
      throw createError({ statusCode: 400, statusMessage: '支付单状态不可支付' })
    }

    const countRow = db.prepare(`
      SELECT COUNT(*) as count FROM orders WHERE payment_batch_id = ?
    `).get(batch.id) as { count: number }

    subject = `购物车合并支付（${countRow.count}项）`
    amountCents = batch.amount_cents
    referenceType = 'batch'
    referenceId = batch.id
  }

  const proto = getHeader(event, 'x-forwarded-proto') || 'http'
  const host = getHeader(event, 'host') || 'localhost:3000'
  const base = `${proto}://${host}`

  const provider = getPaymentProvider(channel)
  const result = await provider.createPayment(event, {
    referenceType,
    referenceId,
    amountCents,
    subject,
    channel,
    notifyBaseUrl: base,
  })

  if (referenceType === 'order') {
    db.prepare('UPDATE orders SET payment_channel = ? WHERE id = ?').run(channel, referenceId)
  }
  else {
    db.prepare('UPDATE payment_batches SET payment_channel = ? WHERE id = ?').run(channel, referenceId)
    db.prepare('UPDATE orders SET payment_channel = ? WHERE payment_batch_id = ?').run(channel, referenceId)
  }

  return { ok: true, payment: result }
})
