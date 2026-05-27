import * as React from 'react'
import { clsx } from 'clsx'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={clsx(
        'flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm',
        'border-gray-200 text-gray-900 placeholder:text-gray-400',
        'dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-0',
        'dark:focus-visible:ring-gray-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'transition-colors',
        error && 'border-red-500 focus-visible:ring-red-500',
        className
      )}
      {...props}
    />
  )
)

Input.displayName = 'Input'
