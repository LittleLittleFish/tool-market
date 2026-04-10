import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { hashPassword } from '../../utils/password'
import { signSession } from '../../utils/session-token'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const body = await readBody<{ email?: string, password?: string }>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password
  if (!email || !password || password.length < 6) {
    throw createError({ statusCode: 400, statusMessage: '邮箱或密码无效' })
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (exists) {
    throw createError({ statusCode: 409, statusMessage: '该邮箱已注册' })
  }

  const passwordHash = await hashPassword(password)
  const result = db.prepare(
    'INSERT INTO users (email, password_hash, roles) VALUES (?, ?, ?) RETURNING id',
  ).get(email, passwordHash, '["buyer"]') as { id: number }

  const token = signSession(result.id, config.sessionSecret)
  setCookie(event, 'geom_session', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 14,
    sameSite: 'lax',
  })

  return { ok: true, user: { id: result.id, email } }
})
