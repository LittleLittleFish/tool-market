import { initDatabase, getDb } from '../../../../utils/db'
import { resolveDatabasePath } from '../../../../utils/paths'
import { requireRole } from '../../../../utils/http'
import { addRoleToUser } from '../../../../utils/user-roles-db'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const userId = Number(event.context.params?.userId)
  if (!Number.isFinite(userId)) {
    throw createError({ statusCode: 400, statusMessage: '无效 userId' })
  }

  const sp = db.prepare('SELECT id FROM seller_profiles WHERE user_id = ?').get(userId) as { id: number } | undefined
  if (!sp) {
    throw createError({ statusCode: 404, statusMessage: '无申请记录' })
  }

  db.prepare('UPDATE seller_profiles SET status = ? WHERE user_id = ?').run('approved', userId)
  addRoleToUser(db, userId, 'seller')

  return { ok: true }
})
