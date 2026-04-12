import { decryptField, encryptField } from './field-crypto'
import { decodePanAccess } from './pan-access'
import { randomUUID } from 'node:crypto'

export type ProductResourceKind = 'binary' | 'source' | 'document' | 'other'

export type ProductResource = {
  id: string
  kind: ProductResourceKind
  label: string
  access: string
  price_cents: number
}

type ProductResourceRow = {
  encrypted_resource_items?: string | null
  encrypted_pan_access?: string | null
  encrypted_pan_url?: string | null
  encrypted_pan_password?: string | null
  encrypted_pan_note?: string | null
  encrypted_source_url?: string | null
  encrypted_source_note?: string | null
}

const VALID_KINDS = new Set<ProductResourceKind>(['binary', 'source', 'document', 'other'])

export function normalizeProductResources (input: unknown): ProductResource[] {
  if (!Array.isArray(input)) {
    return []
  }

  return input
    .map((item) => {
      const row = item as Partial<ProductResource> | null | undefined
      const access = String(row?.access || '').trim()
      if (!access) {
        return null
      }

      const rawKind = String(row?.kind || '').trim() as ProductResourceKind
      const kind = VALID_KINDS.has(rawKind) ? rawKind : 'other'
      const label = String(row?.label || '').trim()
      const price = Math.floor(Number((row as { price_cents?: unknown })?.price_cents))
      const rawId = String((row as { id?: unknown })?.id || '').trim()

      return {
        id: rawId || randomUUID(),
        kind,
        label,
        access,
        price_cents: Number.isFinite(price) && price >= 0 ? price : 0,
      }
    })
    .filter(Boolean)
    .slice(0, 20) as ProductResource[]
}

export function encodeProductResources (resources: unknown, secret: string): string | null {
  const normalized = normalizeProductResources(resources)
  if (!normalized.length) {
    return null
  }
  return encryptField(JSON.stringify(normalized), secret)
}

export function decodeProductResources (row: ProductResourceRow, secret: string): ProductResource[] {
  if (row.encrypted_resource_items) {
    try {
      const decoded = JSON.parse(decryptField(row.encrypted_resource_items, secret))
      const normalized = normalizeProductResources(decoded)
      if (normalized.length) {
        return normalized
      }
    }
    catch {
      // Ignore malformed historical data and fall back to legacy fields.
    }
  }

  const resources: ProductResource[] = []
  const panAccess = decodePanAccess({
    encrypted_pan_access: row.encrypted_pan_access ?? null,
    encrypted_pan_url: row.encrypted_pan_url ?? null,
    encrypted_pan_password: row.encrypted_pan_password ?? null,
    encrypted_pan_note: row.encrypted_pan_note ?? null,
  }, secret)

  if (panAccess) {
    resources.push({
      id: 'legacy-pan-access',
      kind: 'binary',
      label: '网盘资源',
      access: panAccess,
      price_cents: 0,
    })
  }

  const sourceParts: string[] = []
  try {
    if (row.encrypted_source_note) {
      sourceParts.push(decryptField(row.encrypted_source_note, secret))
    }
    if (row.encrypted_source_url) {
      sourceParts.push(decryptField(row.encrypted_source_url, secret))
    }
  }
  catch {
    sourceParts.length = 0
  }

  if (sourceParts.length) {
    resources.push({
      id: 'legacy-source-access',
      kind: 'source',
      label: '源码',
      access: sourceParts.join('\n'),
      price_cents: 0,
    })
  }

  return resources
}

export function summarizeProductResources (resources: ProductResource[]) {
  return resources.map(({ id, kind, label, price_cents }) => ({
    id,
    kind,
    label,
    price_cents,
  }))
}

export function findProductResource (resources: ProductResource[], resourceId: string) {
  return resources.find(item => item.id === resourceId) || null
}
