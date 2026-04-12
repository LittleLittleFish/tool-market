import type { H3Event } from 'h3'

export function getPaymentBaseUrl (event: H3Event): string {
  const config = useRuntimeConfig()
  const override = config.paymentNotifyBaseUrl?.trim()

  if (override) {
    return override.replace(/\/+$/, '')
  }

  const proto = getHeader(event, 'x-forwarded-proto') || 'http'
  const host = getHeader(event, 'host') || 'localhost:3000'
  return `${proto}://${host}`
}