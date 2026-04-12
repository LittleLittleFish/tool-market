import { resolveAlipayCallback } from '../../../utils/alipay-payment'

export default defineEventHandler(async (event) => {
  const raw = await readRawBody(event)
  const body = typeof raw === 'string' ? raw : raw?.toString('utf8') ?? ''

  const result = await resolveAlipayCallback(event, body)
  if (!result.ok) {
    return 'fail'
  }

  return 'success'
})
