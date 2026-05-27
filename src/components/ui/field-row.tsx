import * as React from 'react'
import { clsx } from 'clsx'
import { Label } from './label'

interface FieldRowProps {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  children: React.ReactNode
  className?: string
}

export function FieldRow({ label, htmlFor, required, error, children, className }: FieldRowProps) {
  const generatedId = React.useId()
  const fieldId = htmlFor ?? generatedId
  const errorId = `${fieldId}-error`

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <Label htmlFor={fieldId}>
        {label}
        {required ? (
          <span className="ml-0.5 text-red-500" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>
      {React.Children.map(children, child => {
        if (!React.isValidElement(child)) return child

        return React.cloneElement(
          child as React.ReactElement<{ id?: string; 'aria-describedby'?: string }>,
          {
            id: fieldId,
            'aria-describedby': error ? errorId : undefined,
          }
        )
      })}
      {error ? (
        <p id={errorId} className="text-xs text-red-500" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
