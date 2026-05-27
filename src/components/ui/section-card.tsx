import * as React from 'react'
import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'

interface SectionCardProps {
  title: string
  icon?: React.ReactNode
  children: React.ReactNode
  defaultOpen?: boolean
  className?: string
}

export function SectionCard({
  title,
  icon,
  children,
  defaultOpen = false,
  className,
}: SectionCardProps) {
  const [open, setOpen] = React.useState(defaultOpen)
  const id = React.useId()
  const contentId = `section-content-${id}`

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
        <div id={contentId} className="space-y-4 border-t border-gray-100 p-4 dark:border-gray-800">
          {children}
        </div>
      ) : null}
    </div>
  )
}
