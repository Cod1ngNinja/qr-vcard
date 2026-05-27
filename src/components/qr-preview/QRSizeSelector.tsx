import type { QRSettings, QrSize } from '@/types/contact'

interface QRSizeSelectorProps {
  settings: QRSettings
  onChange: (settings: QRSettings) => void
}

const SIZES: { value: QrSize; label: string }[] = [
  { value: 512, label: 'Small' },
  { value: 1024, label: 'Medium' },
  { value: 2048, label: 'Large' },
]

export function QRSizeSelector({ settings, onChange }: QRSizeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Size:</span>
      <div className="flex gap-1" role="radiogroup" aria-label="QR code size">
        {SIZES.map(size => (
          <button
            key={size.value}
            type="button"
            role="radio"
            aria-checked={settings.size === size.value}
            onClick={() => onChange({ ...settings, size: size.value })}
            className={[
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              settings.size === size.value
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700',
            ].join(' ')}
          >
            {size.label}
          </button>
        ))}
      </div>
    </div>
  )
}
