import { createError } from 'h3'
import type { H3Event } from 'h3'
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider } from './types'

/** Placeholder until WECHAT_* 商户参数就绪；验签与统一下单在此实现 */
export function createWechatProvider (): PaymentProvider {
  return {
    async createPayment (_event: H3Event, input: CreatePaymentInput): Promise<CreatePaymentResult> {
      const configured = Boolean(process.env.WECHAT_MCH_ID && process.env.WECHAT_API_KEY)
      if (!configured) {
        throw createError({
          statusCode: 503,
          statusMessage: '微信支付未配置：请设置 WECHAT_MCH_ID / WECHAT_API_KEY 等',
        })
      }
      return {
        channel: 'wechat',
        prepayId: 'placeholder',
        raw: { referenceType: input.referenceType, referenceId: input.referenceId, note: 'Implement Native/JSAPI unified order' },
      }
    },
    async handleNotify (_event: H3Event, _rawBody: string | Buffer) {
      // TODO: 验签、解密、幂等更新订单
      return {
        ok: false,
        channel: 'wechat',
        referenceType: null,
        referenceId: null,
      }
    },
  }
}
