import { resolve } from 'node:path'

export function resolveDatabasePath (rootDir: string, rawPath: string): string {
  if (rawPath.startsWith('/') || /^[A-Za-z]:\\/.test(rawPath)) {
    return rawPath
  }
  return resolve(rootDir, rawPath)
}
