import { Info } from 'lucide-react'

interface QRPreviewProps {
  dataUrl: string | null
  isGenerating: boolean
  error: string | null
  usedFallback: boolean
}

export function QRPreview({ dataUrl, isGenerating, error, usedFallback }: QRPreviewProps) {
  return (
    <div className="space-y-3">
      {isGenerating ? (
        <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
          <div className="space-y-2 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900 dark:border-gray-600 dark:border-t-gray-100" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Generating QR…</p>
          </div>
        </div>
      ) : null}

      {!isGenerating && error ? (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/20">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      ) : null}

      {!isGenerating && !error && dataUrl ? (
        <>
          <div className="flex justify-center">
            <div className="inline-block rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700">
              <img
                src={dataUrl}
                alt="Generated vCard QR code — scan to import contact"
                className="block"
                style={{ width: 240, height: 240 }}
              />
            </div>
          </div>

          {usedFallback ? (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 dark:border-amber-800 dark:bg-amber-950/20">
              <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-xs text-amber-700 dark:text-amber-400">
                QR optimized for scan compatibility (large payload detected)
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
