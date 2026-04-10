import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const plans = db.prepare(`
    SELECT id, slug, title, price_cents, duration_days FROM membership_plans ORDER BY id
  `).all() as Array<Record<string, unknown>>

  const withProducts = plans.map((plan) => {
    const pids = db.prepare(`
      SELECT product_id FROM membership_plan_products WHERE plan_id = ?
    `).all(plan.id as number) as { product_id: number }[]
    return { ...plan, productIds: pids.map(x => x.product_id) }
  })

  return { plans: withProducts }
})
