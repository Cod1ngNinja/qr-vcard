import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, QrCode } from 'lucide-react'
import { ClearButton } from '@/components/ClearButton'
import { ContactForm } from '@/components/contact-form/ContactForm'
import { DownloadActions } from '@/components/qr-preview/DownloadActions'
import { QRPreview } from '@/components/qr-preview/QRPreview'
import { QRSizeSelector } from '@/components/qr-preview/QRSizeSelector'
import { Button } from '@/components/ui/button'
import { ToastProvider, useToast } from '@/components/ui/toast'
import { useAutoSave } from '@/hooks/useLocalStorage'
import { clearState, defaultContact, loadState, saveLastGenerated } from '@/lib/storage'
import { generateVCard } from '@/lib/generateVCard'
import { generateQRDataUrl } from '@/lib/qrcode'
import { copyToClipboard } from '@/lib/download'
import type { Contact, PersistedState, QRSettings } from '@/types/contact'

const DEFAULT_QR_SETTINGS: QRSettings = { size: 1024, errorCorrection: 'M' }
const DEFAULT_PERSISTED_STATE: PersistedState = { version: 1, contact: defaultContact() }

function AppContent() {
  const { toast } = useToast()
  const initialStateRef = useRef(loadState())
  const initialState = initialStateRef.current
  const [persistedState, setPersistedState] = useState<PersistedState>(initialState)
  const [qrSettings, setQrSettings] = useState<QRSettings>(
    initialState.lastGenerated?.settings ?? DEFAULT_QR_SETTINGS
  )
  const [generatedVCard, setGeneratedVCard] = useState<string | null>(
    initialState.lastGenerated?.vcard ?? null
  )
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [qrError, setQrError] = useState<string | null>(null)
  const [qrUsedFallback, setQrUsedFallback] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const hasHandledInitialQr = useRef(false)
  const hasHandledSizeChange = useRef(false)
  const qrSectionRef = useRef<HTMLDivElement>(null)
  const [showVCard, setShowVCard] = useState(false)
  const [formResetKey, setFormResetKey] = useState(0)

  useAutoSave(persistedState)

  const refreshQr = useCallback(
    async (vcardText: string, settings: QRSettings) => {
      setIsGenerating(true)
      setQrError(null)

      try {
        const result = await generateQRDataUrl(vcardText, settings)
        setQrDataUrl(result.dataUrl)
        setQrUsedFallback(result.usedFallback)
        setQrSettings(current => ({ ...current, errorCorrection: result.errorCorrection }))
        return result
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error'
        setQrDataUrl(null)
        setQrUsedFallback(false)
        setQrError(message)
        throw error
      } finally {
        setIsGenerating(false)
      }
    },
    []
  )

  useEffect(() => {
    if (hasHandledInitialQr.current || !initialState.lastGenerated?.vcard) return

    hasHandledInitialQr.current = true
    refreshQr(initialState.lastGenerated.vcard, initialState.lastGenerated.settings).catch(() => {
      // Error state is already set for the restored QR.
    })
  }, [initialState, refreshQr])

  useEffect(() => {
    if (!hasHandledSizeChange.current) {
      hasHandledSizeChange.current = true
      return
    }

    if (!generatedVCard) return

    const nextSettings = { ...qrSettings, size: qrSettings.size }
    refreshQr(generatedVCard, nextSettings)
      .then(result => {
        const resolvedSettings = { ...nextSettings, errorCorrection: result.errorCorrection }
        setQrSettings(resolvedSettings)
        setPersistedState(previous =>
          previous.lastGenerated
            ? {
                ...previous,
                lastGenerated: {
                  ...previous.lastGenerated,
                  settings: resolvedSettings,
                },
              }
            : previous
        )
        saveLastGenerated(generatedVCard, resolvedSettings)
      })
      .catch(() => {
        // Error state is already set while regenerating.
      })
  }, [qrSettings.size, refreshQr])

  const handleContactChange = useCallback((contact: Contact) => {
    setPersistedState(previous => {
      try {
        const prevJson = JSON.stringify(previous.contact || {})
        const nextJson = JSON.stringify(contact || {})
        if (prevJson === nextJson) return previous
      } catch (e) {
        // fallback to always update if serialization fails
      }

      const lastGenerated = previous.lastGenerated
      const nextGenerated =
        lastGenerated && lastGenerated.vcard === generateVCard(contact, lastGenerated.settings)
          ? lastGenerated
          : undefined

      return { ...previous, contact, lastGenerated: nextGenerated }
    })
  }, [])

  async function handleGenerate(contact: Contact) {
    const vcardText = generateVCard(contact, qrSettings)
    setGeneratedVCard(vcardText)

    const nextState: PersistedState = {
      ...persistedState,
      contact,
      lastGenerated: {
        vcard: vcardText,
        settings: qrSettings,
        timestamp: new Date().toISOString(),
      },
    }

    setPersistedState(nextState)

    try {
      const result = await refreshQr(vcardText, qrSettings)
      const resolvedSettings = { ...qrSettings, errorCorrection: result.errorCorrection }
      setQrSettings(resolvedSettings)
      setPersistedState(previous => ({
        ...previous,
        contact,
        lastGenerated: {
          vcard: vcardText,
          settings: resolvedSettings,
          timestamp: new Date().toISOString(),
        },
      }))
      saveLastGenerated(vcardText, resolvedSettings)
      toast('QR generated successfully')
      window.setTimeout(() => {
        qrSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (error) {
      toast(
        `Generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      )
    }
  }

  function handleQrSettingsChange(nextSettings: QRSettings) {
    setQrSettings(current => ({ ...current, size: nextSettings.size }))
    setPersistedState(previous =>
      previous.lastGenerated
        ? {
            ...previous,
            lastGenerated: {
              ...previous.lastGenerated,
              settings: nextSettings,
            },
          }
        : previous
    )
  }

  function handleClear() {
    clearState()
    setPersistedState(DEFAULT_PERSISTED_STATE)
    setQrSettings(DEFAULT_QR_SETTINGS)
    setGeneratedVCard(null)
    setQrDataUrl(null)
    setQrError(null)
    setQrUsedFallback(false)
    setFormResetKey(key => key + 1)
    toast('Data cleared')
  }

  const hasQR = !!generatedVCard
  const isGeneratedStale = hasQR && generatedVCard !== generateVCard(persistedState.contact, qrSettings)
  const generateButtonLabel = isGeneratedStale ? 'Regenerate QR' : 'Generate QR'
  const staleMessage = 'Contact data changed after this QR was created. Generate a new QR.'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gray-900 dark:bg-white">
              <QrCode className="h-4 w-4 text-white dark:text-gray-900" />
            </div>
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              vCard QR Generator
            </span>
          </div>
          <ClearButton onClear={handleClear} />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 md:pb-6">
        <div className="md:grid md:grid-cols-[1fr_380px] md:gap-6 lg:gap-8">
          <div>
            <ContactForm
              key={formResetKey}
              initialValues={persistedState.contact}
              onGenerate={handleGenerate}
              onChange={handleContactChange}
            />
          </div>

          <div className="hidden md:block">
            <div ref={qrSectionRef} className="sticky top-20 space-y-4">
              <div
                className={[
                  'space-y-4 rounded-xl border bg-white p-5 dark:bg-gray-900/50',
                  isGeneratedStale
                    ? 'border-red-300 dark:border-red-800'
                    : 'border-gray-200 dark:border-gray-800',
                ].join(' ')}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">QR Preview</h2>
                  <QRSizeSelector settings={qrSettings} onChange={handleQrSettingsChange} />
                </div>

                {!hasQR ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800">
                      <QrCode className="h-6 w-6 text-gray-400 dark:text-gray-500" />
                    </div>
                    <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">
                      Fill in the form and click
                      <br />
                      Generate QR to preview
                    </p>
                  </div>
                ) : null}

                <QRPreview
                  dataUrl={qrDataUrl}
                  isGenerating={isGenerating}
                  error={qrError}
                  usedFallback={qrUsedFallback}
                />

                {isGeneratedStale ? (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 dark:border-red-800 dark:bg-red-950/20">
                    <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />
                    <p className="text-xs text-red-700 dark:text-red-400">{staleMessage}</p>
                  </div>
                ) : null}

                {hasQR && generatedVCard && !isGeneratedStale ? (
                  <DownloadActions
                    vcardText={generatedVCard}
                    contactName={persistedState.contact.fullName}
                    settings={qrSettings}
                    qrDataUrl={qrDataUrl}
                  />
                ) : null}
       
                <Button
                  type="submit"
                  form="contact-form"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  isLoading={isGenerating}
                >
                  <QrCode className="h-4 w-4" />
                  {generateButtonLabel}
                </Button>

                {/* Show vCard section (separate) */}
                <div className="mt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => setShowVCard(s => !s)}
                    disabled={!hasQR}
                  >
                    {showVCard ? 'Hide vCard' : 'Show vCard'}
                  </Button>

                  {showVCard && generatedVCard ? (
                    <div className="mt-2 rounded-md border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/40">
                      <div className="mb-2 flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-800 dark:text-gray-200">vCard</div>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={async () => {
                            try {
                              await copyToClipboard(generatedVCard)
                              toast('vCard copied to clipboard')
                            } catch {
                              toast('Copy failed', 'error')
                            }
                          }}
                        >
                          Copy
                        </Button>
                      </div>
                      <pre className="whitespace-pre-wrap text-xs leading-5 text-gray-700 dark:text-gray-300">{generatedVCard}</pre>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 md:hidden" ref={qrSectionRef}>
          {hasQR ? (
            <div
              className={[
                'space-y-4 rounded-xl border bg-white p-4 dark:bg-gray-900/50',
                isGeneratedStale
                  ? 'border-red-300 dark:border-red-800'
                  : 'border-gray-200 dark:border-gray-800',
              ].join(' ')}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">QR Preview</h2>
                <QRSizeSelector settings={qrSettings} onChange={handleQrSettingsChange} />
              </div>
              <QRPreview
                dataUrl={qrDataUrl}
                isGenerating={isGenerating}
                error={qrError}
                usedFallback={qrUsedFallback}
              />
              {isGeneratedStale ? (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 dark:border-red-800 dark:bg-red-950/20">
                  <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />
                  <p className="text-xs text-red-700 dark:text-red-400">{staleMessage}</p>
                </div>
              ) : null}

              {generatedVCard && !isGeneratedStale ? (
                <DownloadActions
                  vcardText={generatedVCard}
                  contactName={persistedState.contact.fullName}
                  settings={qrSettings}
                  qrDataUrl={qrDataUrl}
                />
              ) : null}

              {/* Mobile vCard show/copy */}
              <div className="mt-2">
                <Button variant="ghost" size="sm" className="w-full" onClick={() => setShowVCard(s => !s)} disabled={!hasQR}>
                  {showVCard ? 'Hide vCard' : 'Show vCard'}
                </Button>
                {showVCard && generatedVCard ? (
                  <div className="mt-2 rounded-md border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/40">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-sm font-medium text-gray-800 dark:text-gray-200">vCard</div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          try {
                            await copyToClipboard(generatedVCard)
                            toast('vCard copied to clipboard')
                          } catch {
                            toast('Copy failed', 'error')
                          }
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                    <pre className="whitespace-pre-wrap text-xs leading-5 text-gray-700 dark:text-gray-300">{generatedVCard}</pre>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/90 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/90 md:hidden">
        <Button
          type="submit"
          form="contact-form"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isGenerating}
        >
          <QrCode className="h-4 w-4" />
          {generateButtonLabel}
        </Button>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}
