import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'

export default defineEventHandler(async (event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ displayName?: string }>(event)
  const displayName = body.displayName?.trim() || '卖家'

  const existing = db.prepare('SELECT id, status FROM seller_profiles WHERE user_id = ?').get(u.id) as
    | { id: number, status: string }
    | undefined
  if (existing) {
    return { ok: true, status: existing.status, message: '已提交过申请' }
  }

  db.prepare(
    'INSERT INTO seller_profiles (user_id, status, display_name) VALUES (?, ?, ?)',
  ).run(u.id, 'pending', displayName)

  return { ok: true, status: 'pending' }
})
