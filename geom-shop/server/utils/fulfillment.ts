import type { Database } from 'better-sqlite3'
import { getCommissionRateBps, splitAmount } from './commission'

export function markOrderPaid (db: Database, orderId: number, paymentChannel: string): void {
  const order = db.prepare(`
    SELECT id, buyer_id, product_id, membership_plan_id, amount_cents, status, seller_user_id
    FROM orders WHERE id = ?
  `).get(orderId) as {
    id: number
    buyer_id: number
    product_id: number | null
    membership_plan_id: number | null
    amount_cents: number
    status: string
    seller_user_id: number | null
  } | undefined

  if (!order || order.status === 'paid') {
    return
  }

  const paidAt = new Date().toISOString()

  if (order.product_id) {
    const rate = order.seller_user_id != null
      ? getCommissionRateBps(db, order.seller_user_id)
      : 1500
    const { platform, seller } = splitAmount(order.amount_cents, rate)
    db.prepare(`
      UPDATE orders SET status = 'paid', paid_at = ?, payment_channel = ?,
        commission_rate_bps = ?, platform_amount_cents = ?, seller_amount_cents = ?
      WHERE id = ?
    `).run(paidAt, paymentChannel, rate, platform, seller, orderId)

    db.prepare(`
      INSERT INTO ledger_entries (order_id, party, amount_cents, entry_type) VALUES (?, 'platform', ?, 'commission')
    `).run(orderId, platform)
    db.prepare(`
      INSERT INTO ledger_entries (order_id, party, amount_cents, entry_type) VALUES (?, 'seller', ?, 'sale')
    `).run(orderId, seller)
  }
  else if (order.membership_plan_id) {
    const plan = db.prepare('SELECT duration_days FROM membership_plans WHERE id = ?').get(order.membership_plan_id) as
      { duration_days: number } | undefined
    if (!plan) {
      throw new Error('membership plan missing')
    }
    db.prepare(`
      UPDATE orders SET status = 'paid', paid_at = ?, payment_channel = ?,
        commission_rate_bps = 0, platform_amount_cents = ?, seller_amount_cents = 0
      WHERE id = ?
    `).run(paidAt, paymentChannel, order.amount_cents, orderId)

    db.prepare(`
      INSERT INTO ledger_entries (order_id, party, amount_cents, entry_type) VALUES (?, 'platform', ?, 'membership')
    `).run(orderId, order.amount_cents)

    const exp = new Date()
    exp.setDate(exp.getDate() + plan.duration_days)
    db.prepare(`
      INSERT INTO membership_subscriptions (user_id, plan_id, expires_at) VALUES (?, ?, ?)
    `).run(order.buyer_id, order.membership_plan_id, exp.toISOString())
  }
}

export function markPaymentBatchPaid (db: Database, batchId: number, paymentChannel: string): void {
  const batch = db.prepare(`
    SELECT id, status FROM payment_batches WHERE id = ?
  `).get(batchId) as { id: number, status: string } | undefined

  if (!batch || batch.status === 'paid') {
    return
  }

  const paidAt = new Date().toISOString()
  db.prepare(`
    UPDATE payment_batches
    SET status = 'paid', paid_at = ?, payment_channel = ?
    WHERE id = ?
  `).run(paidAt, paymentChannel, batchId)

  const orderIds = db.prepare(`
    SELECT id FROM orders WHERE payment_batch_id = ? ORDER BY id ASC
  `).all(batchId) as Array<{ id: number }>

  for (const order of orderIds) {
    markOrderPaid(db, order.id, paymentChannel)
  }
}
