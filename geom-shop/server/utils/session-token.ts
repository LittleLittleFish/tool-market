import { createHmac, timingSafeEqual } from 'node:crypto'

export function signSession (userId: number, secret: string, maxAgeSec = 60 * 60 * 24 * 14): string {
  const exp = Math.floor(Date.now() / 1000) + maxAgeSec
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp }), 'utf8').toString('base64url')
  const sig = createHmac('sha256', secret).update(payload).digest('base64url')
  return `${payload}.${sig}`
}

export function verifySession (token: string, secret: string): { sub: number } | null {
  const dot = token.indexOf('.')
  if (dot <= 0) {
    return null
  }
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = createHmac('sha256', secret).update(payload).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null
  }
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { sub: number, exp: number }
  if (typeof data.exp !== 'number' || data.exp < Math.floor(Date.now() / 1000)) {
    return null
  }
  if (typeof data.sub !== 'number') {
    return null
  }
  return { sub: data.sub }
}
