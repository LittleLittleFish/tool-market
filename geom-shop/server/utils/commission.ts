import type { Database } from 'better-sqlite3'

export function getCommissionRateBps (db: Database, sellerUserId: number): number {
  const row = db.prepare(
    'SELECT rate_bps FROM commission_rules WHERE scope = ? AND seller_user_id = ?',
  ).get('seller', sellerUserId) as { rate_bps: number } | undefined
  if (row) {
    return row.rate_bps
  }
  const g = db.prepare(
    'SELECT rate_bps FROM commission_rules WHERE scope = ? AND seller_user_id IS NULL',
  ).get('global') as { rate_bps: number } | undefined
  return g?.rate_bps ?? 1500
}

export function splitAmount (amountCents: number, rateBps: number): { platform: number, seller: number } {
  const platform = Math.floor((amountCents * rateBps) / 10000)
  const seller = amountCents - platform
  return { platform, seller }
}
