import { mkdir, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { dirname, extname, resolve } from 'node:path'
import { resolveDatabasePath } from '../../utils/paths'

function extFromType (type: string) {
  if (type === 'image/png') { return '.png' }
  if (type === 'image/jpeg') { return '.jpg' }
  if (type === 'image/webp') { return '.webp' }
  if (type === 'image/gif') { return '.gif' }
  return ''
}

export default defineEventHandler(async (event) => {
  const files = await readMultipartFormData(event)
  const file = files?.find(part => part.name === 'image' && part.data)

  if (!file?.data || !file.type?.startsWith('image/')) {
    throw createError({ statusCode: 400, statusMessage: '请上传图片文件' })
  }

  const rawDir = useRuntimeConfig().databasePath || './data/app.db'
  const dataDir = resolve(dirname(resolveDatabasePath(process.cwd(), rawDir)), 'uploads')
  await mkdir(dataDir, { recursive: true })

  const ext = extFromType(file.type) || extname(file.filename || '') || '.bin'
  const name = `${randomUUID()}${ext}`
  await writeFile(`${dataDir}/${name}`, file.data)

  return {
    ok: true,
    url: `/api/uploads/${name}`,
  }
})
