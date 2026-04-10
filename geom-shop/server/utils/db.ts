import Database from 'better-sqlite3'
import { mkdirSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
let _db: Database.Database | null = null

const MIGRATIONS = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  roles TEXT NOT NULL DEFAULT '["buyer"]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS seller_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  seller_user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL,
  product_type TEXT NOT NULL DEFAULT 'tool',
  published INTEGER NOT NULL DEFAULT 0,
  review_status TEXT NOT NULL DEFAULT 'approved',
  review_note TEXT,
  is_official INTEGER NOT NULL DEFAULT 0,
  encrypted_resource_items TEXT,
  encrypted_pan_access TEXT,
  encrypted_pan_url TEXT,
  encrypted_pan_password TEXT,
  encrypted_pan_note TEXT,
  encrypted_source_url TEXT,
  encrypted_source_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS membership_plan_products (
  plan_id INTEGER NOT NULL REFERENCES membership_plans(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (plan_id, product_id)
);

CREATE TABLE IF NOT EXISTS payment_batches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  buyer_id INTEGER NOT NULL REFERENCES users(id),
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_channel TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  buyer_id INTEGER NOT NULL REFERENCES users(id),
  product_id INTEGER REFERENCES products(id),
  product_resource_id TEXT,
  payment_batch_id INTEGER REFERENCES payment_batches(id),
  membership_plan_id INTEGER REFERENCES membership_plans(id),
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_channel TEXT,
  commission_rate_bps INTEGER,
  platform_amount_cents INTEGER,
  seller_amount_cents INTEGER,
  seller_user_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  paid_at TEXT,
  CHECK (
    (product_id IS NOT NULL AND membership_plan_id IS NULL)
    OR (product_id IS NULL AND membership_plan_id IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS ledger_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  party TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  entry_type TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS commission_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  scope TEXT NOT NULL DEFAULT 'global',
  seller_user_id INTEGER,
  rate_bps INTEGER NOT NULL DEFAULT 1500,
  UNIQUE(scope, seller_user_id)
);

CREATE TABLE IF NOT EXISTS membership_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  plan_id INTEGER NOT NULL REFERENCES membership_plans(id),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  path TEXT NOT NULL,
  user_id INTEGER REFERENCES users(id),
  visited_at TEXT NOT NULL DEFAULT (datetime('now'))
);

`

export function getDb (): Database.Database {
  if (!_db) {
    throw new Error('Database not initialized; ensure nitro plugin ran')
  }
  return _db
}

export function initDatabase (dbPath: string): Database.Database {
  if (_db) {
    ensureDatabaseSchema(_db)
    return _db
  }
  const dir = dirname(dbPath)
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  _db = new Database(dbPath)
  _db.pragma('journal_mode = WAL')
  ensureDatabaseSchema(_db)
  return _db
}

export function isDbInitialized (): boolean {
  return _db !== null
}

// vitest / tooling
export function __resetDbForTests () {
  _db = null
}

function ensureDatabaseSchema (db: Database.Database) {
  db.exec(MIGRATIONS)
  ensureProductColumns(db)
  ensureOrderColumns(db)
  ensureIndexes(db)
}

function ensureProductColumns (db: Database.Database) {
  const columns = db.prepare('PRAGMA table_info(products)').all() as Array<{ name: string }>
  const names = new Set(columns.map(c => c.name))

  if (!names.has('review_status')) {
    db.exec(`ALTER TABLE products ADD COLUMN review_status TEXT NOT NULL DEFAULT 'approved'`)
  }
  if (!names.has('review_note')) {
    db.exec('ALTER TABLE products ADD COLUMN review_note TEXT')
  }
  if (!names.has('encrypted_resource_items')) {
    db.exec('ALTER TABLE products ADD COLUMN encrypted_resource_items TEXT')
  }
  if (!names.has('encrypted_pan_access')) {
    db.exec('ALTER TABLE products ADD COLUMN encrypted_pan_access TEXT')
  }
  if (!names.has('encrypted_source_url')) {
    db.exec('ALTER TABLE products ADD COLUMN encrypted_source_url TEXT')
  }
  if (!names.has('encrypted_source_note')) {
    db.exec('ALTER TABLE products ADD COLUMN encrypted_source_note TEXT')
  }
}

function ensureOrderColumns (db: Database.Database) {
  const columns = db.prepare('PRAGMA table_info(orders)').all() as Array<{ name: string }>
  const names = new Set(columns.map(c => c.name))

  if (!names.has('product_resource_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN product_resource_id TEXT')
  }
  if (!names.has('payment_batch_id')) {
    db.exec('ALTER TABLE orders ADD COLUMN payment_batch_id INTEGER REFERENCES payment_batches(id)')
  }
}

function ensureIndexes (db: Database.Database) {
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_user_id);
    CREATE INDEX IF NOT EXISTS idx_products_published ON products(published);
    CREATE INDEX IF NOT EXISTS idx_products_review_status ON products(review_status);
    CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_payment_batch ON orders(payment_batch_id);
    CREATE INDEX IF NOT EXISTS idx_payment_batches_buyer ON payment_batches(buyer_id);
    CREATE INDEX IF NOT EXISTS idx_ledger_order ON ledger_entries(order_id);
    CREATE INDEX IF NOT EXISTS idx_sub_user ON membership_subscriptions(user_id);
    CREATE INDEX IF NOT EXISTS idx_site_visits_visited_at ON site_visits(visited_at);
  `)
}
