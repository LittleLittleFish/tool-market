import { getDb, initDatabase } from '../../utils/db'
import { requireRole } from '../../utils/http'
import { resolveDatabasePath } from '../../utils/paths'

export default defineEventHandler((event) => {
  requireRole(event, 'admin')
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const overview = {
    userCount: (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c,
    orderCount: (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c,
    paidOrderCount: (db.prepare(`SELECT COUNT(*) as c FROM orders WHERE status = 'paid'`).get() as { c: number }).c,
    sellerCount: (db.prepare(`SELECT COUNT(*) as c FROM seller_profiles WHERE status = 'approved'`).get() as { c: number }).c,
    pendingSellerCount: (db.prepare(`SELECT COUNT(*) as c FROM seller_profiles WHERE status = 'pending'`).get() as { c: number }).c,
    pendingProductCount: (db.prepare(`SELECT COUNT(*) as c FROM products WHERE review_status = 'pending'`).get() as { c: number }).c,
    publishedProductCount: (db.prepare(`SELECT COUNT(*) as c FROM products WHERE published = 1 AND review_status = 'approved'`).get() as { c: number }).c,
    todayVisitCount: (db.prepare(`SELECT COUNT(*) as c FROM site_visits WHERE visited_at >= datetime('now', 'start of day')`).get() as { c: number }).c,
    todayPaidAmountCents: (db.prepare(`SELECT COALESCE(SUM(amount_cents), 0) as c FROM orders WHERE status = 'paid' AND paid_at >= datetime('now', 'start of day')`).get() as { c: number }).c,
  }

  const recentVisits = db.prepare(`
    SELECT path, COUNT(*) as count
    FROM site_visits
    WHERE visited_at >= datetime('now', 'start of day')
    GROUP BY path
    ORDER BY count DESC, path ASC
    LIMIT 10
  `).all() as Array<{ path: string, count: number }>

  const recentSellerApplications = db.prepare(`
    SELECT sp.id, sp.user_id, sp.display_name, sp.status, sp.created_at, u.email
    FROM seller_profiles sp
    JOIN users u ON u.id = sp.user_id
    ORDER BY sp.id DESC
    LIMIT 8
  `).all() as Array<Record<string, unknown>>

  const recentProductReviews = db.prepare(`
    SELECT p.id, p.title, p.review_status, p.published, p.updated_at, p.created_at, p.is_official,
           u.email as seller_email, COALESCE(sp.display_name, u.email) as seller_name
    FROM products p
    JOIN users u ON u.id = p.seller_user_id
    LEFT JOIN seller_profiles sp ON sp.user_id = p.seller_user_id
    ORDER BY CASE p.review_status WHEN 'pending' THEN 0 WHEN 'rejected' THEN 1 ELSE 2 END, p.id DESC
    LIMIT 8
  `).all() as Array<Record<string, unknown>>

  return {
    overview,
    recentVisits,
    recentSellerApplications,
    recentProductReviews,
  }
})
