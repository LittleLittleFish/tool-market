import type { H3Event } from 'h3'
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider } from './types'

export function createMockProvider (): PaymentProvider {
  return {
    async createPayment (_event: H3Event, input: CreatePaymentInput): Promise<CreatePaymentResult> {
      const param = input.referenceType === 'batch' ? `batchId=${input.referenceId}` : `orderId=${input.referenceId}`
      return {
        channel: 'mock',
        mockCompletePath: `/api/payments/mock/complete?${param}`,
        raw: { referenceType: input.referenceType, referenceId: input.referenceId },
      }
    },
    async handleNotify () {
      return {
        ok: false,
        channel: 'mock',
        referenceType: null,
        referenceId: null,
      }
    },
  }
}
