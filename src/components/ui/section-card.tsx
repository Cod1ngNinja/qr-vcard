import * as React from 'react'
import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'

interface SectionCardProps {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
  // Called when the user tabs forward out of the last focusable element inside an open section
  onTabOut?: () => void
}
export type SectionCardHandle = {
  open: () => void
  focusFirst: () => void
  openAndFocus: () => void
}

export const SectionCard = React.forwardRef<SectionCardHandle, SectionCardProps>(
  ({ title, icon, children, defaultOpen = false, className, onTabOut }, ref) => {
    const [open, setOpen] = React.useState(defaultOpen)
    const id = React.useId()
    const contentId = `section-content-${id}`
    const contentRef = React.useRef<HTMLDivElement | null>(null)

    // Expose a small imperative handle so parents can open the section or focus its first field
    React.useImperativeHandle(ref, () => ({
      open: () => setOpen(true),
      focusFirst: () => {
        if (!contentRef.current) return
        const el = contentRef.current.querySelector<HTMLElement>(
          'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
        )
        if (el) el.focus()
      },
      openAndFocus: () => {
        // Open, then schedule focusing the first focusable element on next frame
        setOpen(true)
        requestAnimationFrame(() => {
          if (!contentRef.current) return
          const el = contentRef.current.querySelector<HTMLElement>(
            'input, select, textarea, button, [tabindex]:not([tabindex="-1"])'
          )
          if (el) el.focus()
        })
      },
    }))

    function handleKeyDown(e: React.KeyboardEvent) {
      if (e.key !== 'Tab' || e.shiftKey) return
      const container = contentRef.current
      if (!container) return
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length))
      const active = document.activeElement as HTMLElement | null
      if (focusable.length && active && active === focusable[focusable.length - 1]) {
        // Let the tab happen, but notify parent that user tabbed out forward
        onTabOut?.()
      }
    }

    return (
      <div
        className={clsx(
          'overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900/50',
          className
        )}
      >
        <button
          type="button"
          onClick={() => setOpen(value => !value)}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900 dark:hover:bg-gray-800/50 dark:focus-visible:ring-gray-400"
          aria-expanded={open}
          aria-controls={contentId}
        >
          <div className="flex items-center gap-2.5">
            {icon ? <span className="text-gray-500 dark:text-gray-400">{icon}</span> : null}
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{title}</span>
          </div>
          <ChevronDown
            className={clsx('h-4 w-4 text-gray-400 transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
        {open ? (
          <div
            id={contentId}
            ref={contentRef}
            onKeyDown={handleKeyDown}
            className="space-y-4 border-t border-gray-100 p-4 dark:border-gray-800"
          >
            {children}
          </div>
        ) : null}
      </div>
    )
  }
)

SectionCard.displayName = 'SectionCard'
