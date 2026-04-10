import { initDatabase, getDb } from '../utils/db'
import { resolveDatabasePath } from '../utils/paths'
import { verifySession } from '../utils/session-token'
import { parseRoles } from '../utils/roles'

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const dbPath = resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db')
  initDatabase(dbPath)
  const db = getDb()

  const token = getCookie(event, 'geom_session')
  if (!token) {
    return
  }

  const v = verifySession(token, config.sessionSecret)
  if (!v) {
    return
  }

  const row = db.prepare('SELECT id, email, roles FROM users WHERE id = ?').get(v.sub) as
    | { id: number, email: string, roles: string }
    | undefined
  if (!row) {
    return
  }

  event.context.user = {
    id: row.id,
    email: row.email,
    roles: parseRoles(row.roles),
  }
})
