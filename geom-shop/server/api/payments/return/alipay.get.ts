import { resolveAlipayCallback } from '../../../utils/alipay-payment'

export default defineEventHandler(async (event) => {
  const result = await resolveAlipayCallback(event, '')
  const target = getReturnTarget(result.referenceType, result.referenceId, result.ok)
  return sendRedirect(event, target, 302)
})

function getReturnTarget (referenceType: 'order' | 'batch' | null, referenceId: number | null, ok: boolean): string {
  if (referenceType === 'order' && referenceId != null) {
    return ok
      ? `/checkout/${referenceId}?payment=success&channel=alipay`
      : `/checkout/${referenceId}?payment=failed&channel=alipay`
  }

  if (referenceType === 'batch' && referenceId != null) {
    return ok
      ? `/checkout/batches/${referenceId}?payment=success&channel=alipay`
      : `/checkout/batches/${referenceId}?payment=failed&channel=alipay`
  }

  return '/account/orders?payment=failed&channel=alipay'
}