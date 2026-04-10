import { initDatabase, getDb } from '../../../utils/db'
import { resolveDatabasePath } from '../../../utils/paths'
import { getPaymentProvider } from '../../../payments'
import { markOrderPaid } from '../../../utils/fulfillment'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const raw = await readRawBody(event)
  const body = typeof raw === 'string' ? raw : raw?.toString('utf8') ?? ''

  const provider = getPaymentProvider('wechat')
  const result = await provider.handleNotify(event, body)
  if (!result.ok || result.orderId == null) {
    return { code: 'FAIL', message: '未处理' }
  }

  markOrderPaid(db, result.orderId, 'wechat')
  return { code: 'SUCCESS' }
})
