import type { H3Event } from 'h3'
import type { PaymentChannel, PaymentProvider } from './types'
import { createMockProvider } from './mock'
import { createWechatProvider } from './wechat'
import { createAlipayProvider } from './alipay'

export function getPaymentProvider (channel: PaymentChannel): PaymentProvider {
  switch (channel) {
    case 'mock':
      return createMockProvider()
    case 'wechat':
      return createWechatProvider()
    case 'alipay':
      return createAlipayProvider()
    default:
      return createMockProvider()
  }
}

export type { PaymentChannel, PaymentProvider, CreatePaymentInput, CreatePaymentResult } from './types'
