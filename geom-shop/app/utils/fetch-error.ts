export function getFetchErrorMessage (error: unknown, fallback = '请求失败'): string {
  if (typeof error === 'object' && error) {
    const e = error as {
      data?: { statusMessage?: string }
      statusMessage?: string
      message?: string
    }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}
