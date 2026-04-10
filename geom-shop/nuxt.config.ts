// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/content'],
  runtimeConfig: {
    appCipherSecret: process.env.APP_CIPHER_SECRET || 'dev-only-change-in-production-min-32-chars-long',
    sessionSecret: process.env.NUXT_SESSION_SECRET || 'dev-session-secret-change-me-32chars',
    databasePath: process.env.DATABASE_PATH || './data/app.db',
    seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@demo.local',
    seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'demo123',
  },
})
