import { useState } from 'react'
import { Copy, Download, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { copyToClipboard, downloadDataUrl, downloadSvg, shareVCard } from '@/lib/download'
import { generateQRSvgString } from '@/lib/qrcode'
import type { QRSettings } from '@/types/contact'

interface DownloadActionsProps {
  vcardText: string
  contactName: string
  settings: QRSettings
  qrDataUrl: string | null
}

export function DownloadActions({
  vcardText,
  contactName,
  settings,
  qrDataUrl,
}: DownloadActionsProps) {
  const { toast } = useToast()
  const [downloadingSvg, setDownloadingSvg] = useState(false)
  const hasShare = typeof navigator !== 'undefined' && !!navigator.share
  const filename = contactName.trim().replace(/\s+/g, '_') || 'contact'

  function handleDownloadPng() {
    if (!qrDataUrl) return
    downloadDataUrl(qrDataUrl, `${filename}_qr.png`)
    toast('PNG downloaded')
  }

  async function handleDownloadSvg() {
    setDownloadingSvg(true)
    try {
      const { svg } = await generateQRSvgString(vcardText, settings)
      downloadSvg(svg, `${filename}_qr.svg`)
      toast('SVG downloaded')
    } catch {
      toast('SVG export failed', 'error')
    } finally {
      setDownloadingSvg(false)
    }
  }

  async function handleCopy() {
    try {
      await copyToClipboard(vcardText)
      toast('vCard copied to clipboard')
    } catch {
      toast('Copy failed', 'error')
    }
  }

  async function handleShare() {
    const success = await shareVCard(vcardText, contactName)
    if (!success) {
      toast('Share not available on this device', 'info')
    }
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant="secondary"
        size="sm"
        onClick={handleDownloadPng}
        disabled={!qrDataUrl}
        aria-label="Download QR code as PNG"
      >
        <Download className="h-3.5 w-3.5" />
        PNG
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={handleDownloadSvg}
        isLoading={downloadingSvg}
        aria-label="Download QR code as SVG"
      >
        {!downloadingSvg ? <Download className="h-3.5 w-3.5" /> : null}
        SVG
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={handleCopy}
        aria-label="Copy vCard text to clipboard"
        className={hasShare ? '' : 'col-span-2'}
      >
        <Copy className="h-3.5 w-3.5" />
        Copy vCard
      </Button>
      {hasShare ? (
        <Button variant="secondary" size="sm" onClick={handleShare} aria-label="Share contact via native share">
          <Share2 className="h-3.5 w-3.5" />
          Share
        </Button>
      ) : null}
    </div>
  )
}
