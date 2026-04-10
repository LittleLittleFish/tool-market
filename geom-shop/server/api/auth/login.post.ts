import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { verifyPassword } from '../../utils/password'
import { signSession } from '../../utils/session-token'
import { parseRoles } from '../../utils/roles'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ email?: string, password?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password
  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: '缺少邮箱或密码' })
  }

  const row = db.prepare('SELECT id, email, password_hash, roles FROM users WHERE email = ?').get(email) as
    | { id: number, email: string, password_hash: string, roles: string }
    | undefined
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    throw createError({ statusCode: 401, statusMessage: '邮箱或密码错误' })
  }

  const token = signSession(row.id, config.sessionSecret)
  setCookie(event, 'geom_session', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
    sameSite: 'lax',
  })

  return { ok: true, user: { id: row.id, email: row.email, roles: parseRoles(row.roles) } }
})
