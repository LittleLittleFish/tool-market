import { initDatabase, getDb } from '../../utils/db'
import { resolveDatabasePath } from '../../utils/paths'
import { requireUser } from '../../utils/http'
import { getPublishAccess } from '../../utils/publisher'

export default defineEventHandler((event) => {
  const u = requireUser(event)
  const config = useRuntimeConfig()
  initDatabase(resolveDatabasePath(process.cwd(), config.databasePath || './data/app.db'))
  const db = getDb()

  const access = getPublishAccess(db, u.roles, u.id)

  return {
    email: u.email,
    roles: u.roles,
    ...access,
  }
})
