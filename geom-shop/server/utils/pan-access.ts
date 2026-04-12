import { decryptField } from './field-crypto'

type PanFields = {
  encrypted_pan_access: string | null
  encrypted_pan_url: string | null
  encrypted_pan_password: string | null
  encrypted_pan_note: string | null
}

export function decodePanAccess (row: PanFields, secret: string): string {
  try {
    if (row.encrypted_pan_access) {
      return decryptField(row.encrypted_pan_access, secret)
    }

    const parts: string[] = []
    if (row.encrypted_pan_url) {
      parts.push(`链接: ${decryptField(row.encrypted_pan_url, secret)}`)
    }
    if (row.encrypted_pan_password) {
      parts.push(`提取码: ${decryptField(row.encrypted_pan_password, secret)}`)
    }
    if (row.encrypted_pan_note) {
      parts.push(decryptField(row.encrypted_pan_note, secret))
    }
    return parts.join('\n')
  }
  catch {
    return ''
  }
}
