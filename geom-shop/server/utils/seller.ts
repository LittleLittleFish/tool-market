import type { Database } from 'better-sqlite3'

export function getApprovedSeller (db: Database, userId: number): { id: number, user_id: number } | null {
  const row = db.prepare(
    'SELECT id, user_id FROM seller_profiles WHERE user_id = ? AND status = ?',
  ).get(userId, 'approved') as { id: number, user_id: number } | undefined
  return row ?? null
}
