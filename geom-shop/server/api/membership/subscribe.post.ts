import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'

/** 创建会员订单（pending），支付流程与商品订单相同 */
export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ planId?: number }>(event)
  const planId = Number(body.planId)
  if (!Number.isFinite(planId)) {
    throw createError({ statusCode: 400, statusMessage: '缺少 planId' })
  }

  const plan = db.prepare('SELECT id, price_cents FROM membership_plans WHERE id = ?').get(planId) as
    | { id: number, price_cents: number }
    | undefined
  if (!plan) {
    throw createError({ statusCode: 404, statusMessage: '计划不存在' })
  }

  const result = db.prepare(`
    INSERT INTO orders (buyer_id, membership_plan_id, amount_cents, status, seller_user_id)
    VALUES (?, ?, ?, 'pending', NULL) RETURNING id
  `).get(u.id, plan.id, plan.price_cents) as { id: number }

  return { ok: true, orderId: result.id, amount_cents: plan.price_cents }
})
