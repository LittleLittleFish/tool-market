export default defineEventHandler((event) => {
  deleteCookie(event, 'geom_session', { path: '/' })
  return { ok: true }
})
