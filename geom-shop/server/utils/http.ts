import { createError, type H3Event } from 'h3'
import { hasRole } from './roles'

export function requireUser (event: H3Event) {
  const u = event.context.user
  if (!u) {
    throw createError({ statusCode: 401, statusMessage: '需要登录' })
  }
  return u
}

export function requireRole (event: H3Event, role: string) {
  const u = requireUser(event)
  if (!hasRole(u.roles, role)) {
    throw createError({ statusCode: 403, statusMessage: '权限不足' })
  }
  return u
}
