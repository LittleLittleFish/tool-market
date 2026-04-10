import { decodeProductResources, findProductResource } from './product-resources'
import { getProductCoverImageUrl } from './product-cover'

export function decorateOrderRow (row: Record<string, unknown>, secret: string) {
  const productResourceId = String(row.product_resource_id || '')
  const resources = row.product_id
    ? decodeProductResources(row as Parameters<typeof decodeProductResources>[0], secret)
    : []
  const productResource = productResourceId
    ? findProductResource(resources, productResourceId)
    : null
  const paidResources = row.status === 'paid'
    ? (productResource ? [productResource] : resources)
    : []

  return {
    ...row,
    cover_image_url: getProductCoverImageUrl(String(row.description || '')),
    is_official: Boolean(row.is_official),
    product_resource_label: productResource?.label || null,
    paid_resources: paidResources.map(item => ({
      kind: item.kind,
      label: item.label,
      access: item.access,
    })),
  }
}
