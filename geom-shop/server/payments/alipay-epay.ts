import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'
import type { CreatePaymentInput } from './types'

interface AlipayEpayConfig {
  apiBaseUrl: string
  pid: string
  key: string
}

export interface AlipayCallbackParams {
  pid: string
  type: string
  out_trade_no: string
  trade_no: string
  name: string
  money: string
  param: string
  trade_status: string
  sign_type: string
  sign: string
}

export function getAlipayEpayConfig (): AlipayEpayConfig {
  const apiBaseUrl = (process.env.ALIPAY_EPAY_API_URL || 'https://z-pay.cn/').trim()
  const pid = (process.env.ALIPAY_EPAY_PID || '').trim()
  const key = (process.env.ALIPAY_EPAY_KEY || '').trim()

  if (!pid || !key) {
    throw createError({
      statusCode: 503,
      statusMessage: '支付宝未配置：请设置 ALIPAY_EPAY_PID 和 ALIPAY_EPAY_KEY',
    })
  }

  return {
    apiBaseUrl: apiBaseUrl.endsWith('/') ? apiBaseUrl : `${apiBaseUrl}/`,
    pid,
    key,
  }
}

export function buildReferenceParam (input: Pick<CreatePaymentInput, 'referenceType' | 'referenceId'>): string {
  return `${input.referenceType}:${input.referenceId}`
}

export function parseReferenceParam (value: string | null | undefined): { referenceType: 'order' | 'batch', referenceId: number } | null {
  if (!value) {
    return null
  }

  const [referenceType, rawId] = value.split(':')
  if ((referenceType !== 'order' && referenceType !== 'batch') || !rawId) {
    return null
  }

  const referenceId = Number(rawId)
  if (!Number.isInteger(referenceId) || referenceId <= 0) {
    return null
  }

  return {
    referenceType,
    referenceId,
  }
}

export function buildOutTradeNo (input: Pick<CreatePaymentInput, 'referenceType' | 'referenceId'>): string {
  const timestamp = Date.now()
  return `${input.referenceType}-${input.referenceId}-${timestamp}`
}

export function amountCentsToYuan (amountCents: number): string {
  return (amountCents / 100).toFixed(2)
}

export function amountYuanToCents (money: string): number | undefined {
  if (!/^\d+(\.\d{1,2})?$/.test(money)) {
    return undefined
  }

  return Math.round(Number(money) * 100)
}

export function signEpayParams (params: Record<string, string>, hashKey: string): string {
  const sortedEntries = Object.entries(params)
    .filter(([key, value]) => key !== 'sign' && key !== 'sign_type' && value != null && value !== '')
    .sort(([left], [right]) => left.localeCompare(right))

  const payload = sortedEntries
    .map(([key, value]) => `${key}=${value}`)
    .join('&')

  return createHash('md5').update(`${payload}${hashKey}`).digest('hex').toLowerCase()
}

export function buildAlipayRedirectUrl (event: H3Event, input: CreatePaymentInput): string {
  const config = getAlipayEpayConfig()
  const referenceParam = buildReferenceParam(input)
  const outTradeNo = buildOutTradeNo(input)
  const notifyUrl = `${input.notifyBaseUrl}/api/payments/notify/alipay`
  const returnUrl = `${input.notifyBaseUrl}/api/payments/return/alipay`
  const subject = input.subject.slice(0, 128)

  const params: Record<string, string> = {
    pid: config.pid,
    type: 'alipay',
    notify_url: notifyUrl,
    return_url: returnUrl,
    out_trade_no: outTradeNo,
    name: subject,
    money: amountCentsToYuan(input.amountCents),
    param: referenceParam,
    sign_type: 'MD5',
  }

  const sign = signEpayParams(params, config.key)
  const query = new URLSearchParams({
    ...params,
    sign,
  })

  return `${config.apiBaseUrl}submit.php?${query.toString()}`
}

export function readAlipayCallbackParams (event: H3Event, rawBody: string | Buffer): AlipayCallbackParams | null {
  const method = event.node.req.method?.toUpperCase() || 'GET'

  if (method === 'GET') {
    const query = getQuery(event)
    return normalizeAlipayCallbackParams(query)
  }

  const body = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8')
  const params = new URLSearchParams(body)
  return normalizeAlipayCallbackParams(Object.fromEntries(params.entries()))
}

export function verifyAlipayCallback (params: AlipayCallbackParams): boolean {
  const config = getAlipayEpayConfig()
  if (params.pid !== config.pid) {
    return false
  }

  const expectedSign = signEpayParams({
    pid: params.pid,
    type: params.type,
    out_trade_no: params.out_trade_no,
    trade_no: params.trade_no,
    name: params.name,
    money: params.money,
    param: params.param,
    trade_status: params.trade_status,
    sign_type: params.sign_type,
  }, config.key)

  return expectedSign === params.sign.toLowerCase()
}

export function isSuccessfulAlipayStatus (status: string): boolean {
  return status === 'TRADE_SUCCESS' || status === 'TRADE_FINISHED'
}

function normalizeAlipayCallbackParams (input: Record<string, unknown>): AlipayCallbackParams | null {
  const requiredKeys = ['pid', 'type', 'out_trade_no', 'trade_no', 'name', 'money', 'param', 'trade_status', 'sign_type', 'sign'] as const

  const normalized = {} as Record<(typeof requiredKeys)[number], string>
  for (const key of requiredKeys) {
    const value = input[key]
    if (typeof value !== 'string' || !value) {
      return null
    }
    normalized[key] = value
  }

  return normalized as AlipayCallbackParams
}