import * as React from 'react'
import { clsx } from 'clsx'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={clsx('text-sm font-medium leading-none text-gray-700 dark:text-gray-300', className)}
    {...props}
  />
))

Label.displayName = 'Label'
