import { access, readFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { resolveDatabasePath } from '../../utils/paths'

function typeFromExt (ext: string) {
  if (ext === '.png') { return 'image/png' }
  if (ext === '.jpg' || ext === '.jpeg') { return 'image/jpeg' }
  if (ext === '.webp') { return 'image/webp' }
  if (ext === '.gif') { return 'image/gif' }
  return 'application/octet-stream'
}

export default defineEventHandler(async (event) => {
  const rawName = getRouterParam(event, 'name') || ''
  const name = Array.isArray(rawName) ? rawName.join('/') : rawName

  if (!/^[a-zA-Z0-9-]+\.[a-zA-Z0-9]+$/.test(name)) {
    throw createError({ statusCode: 400, statusMessage: '无效文件名' })
  }

  const rawDir = useRuntimeConfig().databasePath || './data/app.db'
  const dataDir = resolve(dirname(resolveDatabasePath(process.cwd(), rawDir)), 'uploads')
  const filePath = resolve(dataDir, name)

  await access(filePath, constants.R_OK).catch(() => {
    throw createError({ statusCode: 404, statusMessage: '图片不存在' })
  })

  setHeader(event, 'Content-Type', typeFromExt(extname(name).toLowerCase()))
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  return readFile(filePath)
})
