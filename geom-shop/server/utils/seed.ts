import type { Database } from 'better-sqlite3'
import { hashPassword } from './password'
import { encryptField } from './field-crypto'
import { encodeProductResources } from './product-resources'

export async function runSeed (
  db: Database,
  opts: {
    appCipherSecret: string
    adminEmail: string
    adminPassword: string
  },
): Promise<void> {
  const count = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }
  if (count.c > 0) {
    return
  }

  const platformHash = await hashPassword('__platform_internal_no_login__')
  const platform = db.prepare(
    'INSERT INTO users (email, password_hash, roles) VALUES (?, ?, ?) RETURNING id',
  ).get('platform@internal', platformHash, '["buyer","seller"]') as { id: number }

  db.prepare(
    'INSERT INTO seller_profiles (user_id, status, display_name) VALUES (?, ?, ?)',
  ).run(platform.id, 'approved', '平台官方')

  const adminHash = await hashPassword(opts.adminPassword)
  db.prepare(
    'INSERT INTO users (email, password_hash, roles) VALUES (?, ?, ?)',
  ).run(opts.adminEmail, adminHash, '["buyer","admin"]')

  db.prepare(
    'INSERT INTO commission_rules (scope, seller_user_id, rate_bps) VALUES (?, NULL, ?)',
  ).run('global', 1500)

  const secret = opts.appCipherSecret
  const urlEnc = encryptField('https://pan.example.com/s/official-demo', secret)
  const passEnc = encryptField('demo1234', secret)
  const noteEnc = encryptField('官方示例：请替换为真实网盘链接', secret)
  const panAccessEnc = encryptField(
    '链接:https://pan.example.com/s/official-demo 提取码:demo1234 复制这段内容后打开网盘 App，操作更方便。',
    secret,
  )
  const resourcesEnc = encodeProductResources([
    {
      id: 'seed-binary',
      kind: 'binary',
      label: '官方可执行程序',
      access: '链接:https://pan.example.com/s/official-demo 提取码:demo1234 复制这段内容后打开网盘 App，操作更方便。',
      price_cents: 5900,
    },
    {
      id: 'seed-source',
      kind: 'source',
      label: '示例源码',
      access: '示例源码地址：请替换为真实源码仓库或压缩包链接。\nhttps://github.com/example/project-template',
      price_cents: 3900,
    },
  ], secret)

  const p1 = db.prepare(`
    INSERT INTO products (seller_user_id, title, description, price_cents, product_type, published, is_official, encrypted_resource_items, encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note, encrypted_source_url, encrypted_source_note)
    VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?, ?, NULL, NULL) RETURNING id
  `).get(
    platform.id,
    '官方示例资源包 A',
    `## 资源介绍

这是一个示例商品，演示平台如何发布自定义工具、资料或教程。

- 支持 Markdown 编写详情
- 可配置网盘交付
- 可配置源码链接
`,
    9900,
    'tool',
    resourcesEnc,
    panAccessEnc,
    urlEnc,
    passEnc,
    noteEnc,
  ) as { id: number }

  const p2 = db.prepare(`
    INSERT INTO products (seller_user_id, title, description, price_cents, product_type, published, is_official, encrypted_resource_items, encrypted_pan_access, encrypted_pan_url, encrypted_pan_password, encrypted_pan_note, encrypted_source_url, encrypted_source_note)
    VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?, ?, ?, ?, NULL, NULL) RETURNING id
  `).get(
    platform.id,
    '官方示例教程 B',
    `## 教程说明

发布者可以上传任何类型的教程、项目模板或资料合集。

### 购买后可见

- 网盘链接
- 提取码
- 源码仓库或源码压缩包链接
`,
    4900,
    'tutorial',
    resourcesEnc,
    panAccessEnc,
    urlEnc,
    passEnc,
    noteEnc,
  ) as { id: number }

  const plan = db.prepare(`
    INSERT INTO membership_plans (slug, title, price_cents, duration_days) VALUES (?, ?, ?, ?) RETURNING id
  `).get('vip-year', '官方年度会员', 19900, 365) as { id: number }

  db.prepare('INSERT INTO membership_plan_products (plan_id, product_id) VALUES (?, ?)').run(plan.id, p1.id)
  db.prepare('INSERT INTO membership_plan_products (plan_id, product_id) VALUES (?, ?)').run(plan.id, p2.id)

  // eslint-disable-next-line no-console
  console.info(`[geom-shop] Seeded DB: admin ${opts.adminEmail} / ${opts.adminPassword}, platform user id=${platform.id}`)
}
