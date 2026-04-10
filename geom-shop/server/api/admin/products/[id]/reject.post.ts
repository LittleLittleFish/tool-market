import { getDb, initDatabase } from '../../../../utils/db'
import { requireRole } from '../../../../utils/http'
import { resolveDatabasePath } from '../../../../utils/paths'

export default defineEventHandler(async (event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: '无效 id' })
  }

  const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(id) as { id: number } | undefined
  if (!exists) {
    throw createError({ statusCode: 404, statusMessage: '工具不存在' })
  }

  const body = await readBody<{ note?: string }>(event)

  db.prepare(`
    UPDATE products
    SET review_status = 'rejected', review_note = ?, published = 0, updated_at = datetime('now')
    WHERE id = ?
  `).run(String(body.note || '').trim() || '待修改后重新提交', id)

  return { ok: true }
})
