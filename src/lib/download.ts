export function downloadDataUrl(dataUrl: string, filename: string): void {
  const anchor = document.createElement('a')
  anchor.href = dataUrl
  anchor.download = filename
  anchor.click()
}

export function downloadSvg(svgString: string, filename: string): void {
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.focus()
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

export async function shareVCard(vcardText: string, name: string): Promise<boolean> {
  if (!navigator.share) return false

  try {
    const safeName = name.trim().replace(/\s+/g, '_') || 'contact'
    const blob = new Blob([vcardText], { type: 'text/vcard' })
    const file = new File([blob], `${safeName}.vcf`, { type: 'text/vcard' })

    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        title: `Contact: ${name || 'Contact'}`,
        files: [file],
      })
    } else {
      await navigator.share({
        title: `Contact: ${name || 'Contact'}`,
        text: vcardText,
      })
    }

    return true
  } catch {
    return false
  }
}
