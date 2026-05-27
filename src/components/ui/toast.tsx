import * as React from 'react'
import { clsx } from 'clsx'
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: string
  message: string
  type: ToastType
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([])

  const toast = React.useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
    window.setTimeout(() => {
      setToasts(prev => prev.filter(currentToast => currentToast.id !== id))
    }, 3000)
  }, [])

  const dismiss = React.useCallback((id: string) => {
    setToasts(prev => prev.filter(currentToast => currentToast.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[100] flex w-full max-w-xs flex-col gap-2"
        aria-live="polite"
        aria-label="Notifications"
      >
        {toasts.map(currentToast => (
          <ToastItem key={currentToast.id} toast={currentToast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage
  onDismiss: (id: string) => void
}) {
  const icons = {
    success: <CheckCircle className="h-4 w-4 flex-shrink-0 text-green-600 dark:text-green-400" />,
    error: <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />,
    info: <Info className="h-4 w-4 flex-shrink-0 text-blue-600 dark:text-blue-400" />,
  }

  return (
    <div
      role="status"
      className={clsx(
        'flex items-start gap-3 rounded-lg border p-3 shadow-lg',
        'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900'
      )}
    >
      {icons[toast.type]}
      <p className="flex-1 text-sm text-gray-700 dark:text-gray-300">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="text-gray-400 hover:text-gray-600 focus:outline-none dark:hover:text-gray-200"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
