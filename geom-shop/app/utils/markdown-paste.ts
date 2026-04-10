export async function pasteClipboardImageAsMarkdown (
  event: ClipboardEvent,
  textarea: HTMLTextAreaElement | null,
  currentValue: string,
  updateValue: (next: string) => void,
) {
  const file = Array.from(event.clipboardData?.items || [])
    .find(item => item.type.startsWith('image/'))
    ?.getAsFile()

  if (!file || !textarea) {
    return
  }

  event.preventDefault()
  const formData = new FormData()
  formData.append('image', file, file.name || 'pasted-image.png')

  const { url } = await $fetch<{ url: string }>('/api/uploads/image', {
    method: 'POST',
    body: formData,
  })

  const markdown = `\n![粘贴图片](${url})\n`
  const start = textarea.selectionStart ?? currentValue.length
  const end = textarea.selectionEnd ?? currentValue.length
  const next = currentValue.slice(0, start) + markdown + currentValue.slice(end)
  updateValue(next)

  requestAnimationFrame(() => {
    const cursor = start + markdown.length
    textarea.focus()
    textarea.setSelectionRange(cursor, cursor)
  })
}
