import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { requireUser } from '../../../utils/http'
import { getPaymentProvider } from '../../../payments'
import { getPaymentBaseUrl } from '../../../utils/payment-base-url'

const TEST_PLAN_SLUG = 'alipay-test-1fen'
const TEST_PLAN_TITLE = '支付宝 1 分支付测试'

export default defineEventHandler(async (event) => {
  if (!import.meta.dev && process.env.NODE_ENV === 'production') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  let plan = db.prepare('SELECT id FROM membership_plans WHERE slug = ?').get(TEST_PLAN_SLUG) as
    | { id: number }
    | undefined

  if (!plan) {
    plan = db.prepare(`
      INSERT INTO membership_plans (slug, title, price_cents, duration_days)
      VALUES (?, ?, 1, 1)
      RETURNING id
    `).get(TEST_PLAN_SLUG, TEST_PLAN_TITLE) as { id: number }
  }

  const order = db.prepare(`
    INSERT INTO orders (buyer_id, membership_plan_id, amount_cents, status, seller_user_id)
    VALUES (?, ?, 1, 'pending', NULL)
    RETURNING id
  `).get(u.id, plan.id) as { id: number }

  const base = getPaymentBaseUrl(event)

  const provider = getPaymentProvider('alipay')
  const payment = await provider.createPayment(event, {
    referenceType: 'order',
    referenceId: order.id,
    amountCents: 1,
    subject: TEST_PLAN_TITLE,
    channel: 'alipay',
    notifyBaseUrl: base,
  })

  db.prepare('UPDATE orders SET payment_channel = ? WHERE id = ?').run('alipay', order.id)

  return {
    ok: true,
    orderId: order.id,
    amountCents: 1,
    payment,
  }
})