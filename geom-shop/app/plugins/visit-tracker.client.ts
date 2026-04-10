export default defineNuxtPlugin((nuxtApp) => {
  const sent = new Set<string>()

  async function sendVisit (path: string) {
    if (!path || sent.has(path)) {
      return
    }
    sent.add(path)
    try {
      await $fetch('/api/metrics/visit', {
        method: 'POST',
        body: { path },
      })
    }
    catch {
      // Ignore analytics failures to avoid affecting user flows.
    }
  }

  nuxtApp.hook('page:finish', () => {
    sendVisit(window.location.pathname)
  })
})
