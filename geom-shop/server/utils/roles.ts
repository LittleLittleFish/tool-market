export function parseRoles (json: string): string[] {
  try {
    const v = JSON.parse(json) as unknown
    return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []
  }
 catch {
    return []
  }
}

export function hasRole (roles: string[], role: string): boolean {
  return roles.includes(role)
}
