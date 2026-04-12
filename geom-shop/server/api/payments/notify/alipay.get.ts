import { resolveAlipayCallback } from '../../../utils/alipay-payment'

export default defineEventHandler(async (event) => {
  const result = await resolveAlipayCallback(event, '')
  if (!result.ok) {
    return 'fail'
  }

  return 'success'
})