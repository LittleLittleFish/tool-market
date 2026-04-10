import { createError } from 'h3'
import type { H3Event } from 'h3'
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider } from './types'

/** Placeholder until ALIPAY_* 参数就绪 */
export function createAlipayProvider (): PaymentProvider {
  return {
    async createPayment (_event: H3Event, input: CreatePaymentInput): Promise<CreatePaymentResult> {
      const configured = Boolean(process.env.ALIPAY_APP_ID && process.env.ALIPAY_PRIVATE_KEY)
      if (!configured) {
        throw createError({
          statusCode: 503,
          statusMessage: '支付宝未配置：请设置 ALIPAY_APP_ID / ALIPAY_PRIVATE_KEY 等',
        })
      }
      return {
        channel: 'alipay',
        mwebUrl: 'https://example.invalid/alipay-placeholder',
        raw: { referenceType: input.referenceType, referenceId: input.referenceId },
      }
    },
    async handleNotify (_event: H3Event, _rawBody: string | Buffer) {
      return { orderId: null, ok: false }
    },
  }
}
