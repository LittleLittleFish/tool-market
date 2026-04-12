import { createError } from 'h3'
import type { H3Event } from 'h3'
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider } from './types'
import {
  amountYuanToCents,
  buildAlipayRedirectUrl,
  isSuccessfulAlipayStatus,
  parseReferenceParam,
  readAlipayCallbackParams,
  verifyAlipayCallback,
} from './alipay-epay'

export function createAlipayProvider (): PaymentProvider {
  return {
    async createPayment (event: H3Event, input: CreatePaymentInput): Promise<CreatePaymentResult> {
      const redirectUrl = buildAlipayRedirectUrl(event, input)

      return {
        channel: 'alipay',
        redirectUrl,
        mwebUrl: redirectUrl,
        raw: {
          referenceType: input.referenceType,
          referenceId: input.referenceId,
        },
      }
    },
    async handleNotify (event: H3Event, rawBody: string | Buffer) {
      const params = readAlipayCallbackParams(event, rawBody)
      if (!params) {
        return {
          ok: false,
          channel: 'alipay',
          referenceType: null,
          referenceId: null,
        }
      }

      if (params.type !== 'alipay' || !verifyAlipayCallback(params) || !isSuccessfulAlipayStatus(params.trade_status)) {
        return {
          ok: false,
          channel: 'alipay',
          referenceType: null,
          referenceId: null,
          raw: params,
        }
      }

      const reference = parseReferenceParam(params.param)
      const amountCents = amountYuanToCents(params.money)
      if (!reference || amountCents == null) {
        return {
          ok: false,
          channel: 'alipay',
          referenceType: null,
          referenceId: null,
          raw: params,
        }
      }

      return {
        ok: true,
        channel: 'alipay',
        referenceType: reference.referenceType,
        referenceId: reference.referenceId,
        amountCents,
        outTradeNo: params.out_trade_no,
        externalTradeNo: params.trade_no,
        raw: params,
      }
    },
  }
}
