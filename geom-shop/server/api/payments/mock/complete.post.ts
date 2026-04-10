import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { requireUser } from '../../../utils/http'
import { markOrderPaid, markPaymentBatchPaid } from '../../../utils/fulfillment'

export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const q = getQuery(event)
  let orderId = Number(q.orderId)
  let batchId = Number(q.batchId)
  if (!Number.isFinite(orderId)) {
    const body = await readBody<{ orderId?: number, batchId?: number }>(event).catch(() => ({}))
    orderId = Number(body?.orderId)
    batchId = Number(body?.batchId)
  }
  if (Number.isFinite(orderId) === Number.isFinite(batchId)) {
    throw createError({ statusCode: 400, statusMessage: '缺少 orderId 或 batchId' })
  }

  if (Number.isFinite(orderId)) {
    const order = db.prepare(
      'SELECT id, buyer_id, status, payment_channel FROM orders WHERE id = ?',
    ).get(orderId) as { id: number, buyer_id: number, status: string, payment_channel: string | null } | undefined

    if (!order || order.buyer_id !== u.id) {
      throw createError({ statusCode: 404, statusMessage: '订单不存在' })
    }
    if (order.status !== 'pending') {
      return { ok: true, already: true }
    }

    const channel = order.payment_channel || 'mock'
    db.prepare('UPDATE orders SET payment_channel = ? WHERE id = ?').run(channel, orderId)
    markOrderPaid(db, orderId, channel)

    return { ok: true, orderId }
  }

  const batch = db.prepare(
    'SELECT id, buyer_id, status, payment_channel FROM payment_batches WHERE id = ?',
  ).get(batchId) as { id: number, buyer_id: number, status: string, payment_channel: string | null } | undefined

  if (!batch || batch.buyer_id !== u.id) {
    throw createError({ statusCode: 404, statusMessage: '支付单不存在' })
  }
  if (batch.status !== 'pending') {
    return { ok: true, already: true }
  }

  const channel = batch.payment_channel || 'mock'
  db.prepare('UPDATE payment_batches SET payment_channel = ? WHERE id = ?').run(channel, batchId)
  markPaymentBatchPaid(db, batchId, channel)

  return { ok: true, batchId }
})
