import type { Database } from 'better-sqlite3'
import { parseRoles } from './roles'

export function addRoleToUser (db: Database, userId: number, role: string): void {
  const row = db.prepare('SELECT roles FROM users WHERE id = ?').get(userId) as { roles: string } | undefined
  if (!row) {
    return
  }
  const r = parseRoles(row.roles)
  if (!r.includes(role)) {
    r.push(role)
  }
  db.prepare('UPDATE users SET roles = ? WHERE id = ?').run(JSON.stringify(r), userId)
}
