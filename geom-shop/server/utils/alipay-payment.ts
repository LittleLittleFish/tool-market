import { initDatabase, getDb } from './db'
import { resolveDatabasePath } from './paths'
import { getPaymentProvider } from '../payments'
import { markOrderPaid, markPaymentBatchPaid } from './fulfillment'

export async function resolveAlipayCallback (event: H3Event, rawBody: string | Buffer) {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const provider = getPaymentProvider('alipay')
  const result = await provider.handleNotify(event, rawBody)
  if (!result.ok || result.referenceType == null || result.referenceId == null || result.amountCents == null) {
    return result
  }

  if (result.referenceType === 'order') {
    const order = db.prepare('SELECT id, amount_cents, status FROM orders WHERE id = ?').get(result.referenceId) as
      { id: number, amount_cents: number, status: string } | undefined

    if (!order || order.amount_cents !== result.amountCents) {
      return {
        ...result,
        ok: false,
      }
    }

    if (order.status !== 'paid') {
      markOrderPaid(db, result.referenceId, 'alipay')
    }

    return result
  }

  const batch = db.prepare('SELECT id, amount_cents, status FROM payment_batches WHERE id = ?').get(result.referenceId) as
    { id: number, amount_cents: number, status: string } | undefined

  if (!batch || batch.amount_cents !== result.amountCents) {
    return {
      ...result,
      ok: false,
    }
  }

  if (batch.status !== 'paid') {
    markPaymentBatchPaid(db, result.referenceId, 'alipay')
  }

  return result
}