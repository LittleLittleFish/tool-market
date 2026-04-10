export default defineEventHandler((event) => {
  const u = event.context.user
  return { user: u ?? null }
})
