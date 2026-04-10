export function getProductCoverImageUrl (description: string | null | undefined) {
  if (!description) {
    return ''
  }

  const match = description.match(/!\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/)
  return match?.[1]?.trim() || ''
}
