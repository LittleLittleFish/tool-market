import type { Database } from 'better-sqlite3'

export type PublishAccess = {
  canPublish: boolean
  mode: 'official' | 'seller' | 'none'
  sellerStatus: 'approved' | 'pending' | 'rejected' | 'none'
}

export function getPublishAccess (db: Database, roles: string[], userId: number): PublishAccess {
  if (roles.includes('admin')) {
    return {
      canPublish: true,
      mode: 'official',
      sellerStatus: 'approved',
    }
  }

  const row = db.prepare(
    'SELECT status FROM seller_profiles WHERE user_id = ?',
  ).get(userId) as { status: 'approved' | 'pending' | 'rejected' } | undefined

  if (!row) {
    return {
      canPublish: false,
      mode: 'none',
      sellerStatus: 'none',
    }
  }

  return {
    canPublish: row.status === 'approved',
    mode: row.status === 'approved' ? 'seller' : 'none',
    sellerStatus: row.status,
  }
}
