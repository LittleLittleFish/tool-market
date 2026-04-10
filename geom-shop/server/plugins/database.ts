import { resolveDatabasePath } from '../utils/paths'
import { initDatabase, getDb } from '../utils/db'
import { runSeed } from '../utils/seed'

export default defineNitroPlugin(async (nitroApp) => {
  const config = useRuntimeConfig()
  const rootDir = nitroApp?.options?.rootDir || process.cwd()
  const dbPath = resolveDatabasePath(rootDir, config.databasePath || './data/app.db')
  initDatabase(dbPath)
  await runSeed(getDb(), {
    appCipherSecret: config.appCipherSecret,
    adminEmail: config.seedAdminEmail,
    adminPassword: config.seedAdminPassword,
  })
})
