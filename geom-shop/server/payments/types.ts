import type { H3Event } from 'h3'

export type PaymentChannel = 'mock' | 'wechat' | 'alipay'

export interface CreatePaymentInput {
  referenceType: 'order' | 'batch'
  referenceId: number
  amountCents: number
  subject: string
  channel: PaymentChannel
  /** Return URL after pay (mobile / web) */
  notifyBaseUrl: string
}

export interface CreatePaymentResult {
  channel: PaymentChannel
  /** Mock: local completion URL; WeChat/Alipay: prepay id or redirect URL placeholder */
  mockCompletePath?: string
  prepayId?: string
  qrCodeUrl?: string
  mwebUrl?: string
  redirectUrl?: string
  raw?: Record<string, unknown>
}

export interface PaymentNotificationResult {
  ok: boolean
  channel: PaymentChannel
  referenceType: 'order' | 'batch' | null
  referenceId: number | null
  amountCents?: number
  outTradeNo?: string
  externalTradeNo?: string
  raw?: Record<string, unknown>
}

export interface PaymentProvider {
  createPayment (event: H3Event, input: CreatePaymentInput): Promise<CreatePaymentResult>
  /** Async notify body (raw string or Buffer); return true if order was handled */
  handleNotify (event: H3Event, rawBody: string | Buffer): Promise<PaymentNotificationResult>
}
