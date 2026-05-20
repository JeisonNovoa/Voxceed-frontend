import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

import { cn } from '../../lib/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  /** Icono opcional a la izquierda del campo. */
  icon?: ReactNode
}

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, icon, className, id, ...props },
  ref,
) {
  const inputId = id ?? props.name
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'w-full rounded-xl bg-surface-900/80 border border-white/10 px-4 py-2.5 text-white placeholder:text-gray-600',
            'transition-colors focus:border-primary-500/70 focus:bg-surface-900 focus:outline-none',
            'disabled:opacity-60 disabled:cursor-not-allowed',
            icon && 'pl-10',
            error && 'border-danger-500/60',
            className,
          )}
          {...props}
        />
      </div>
      {error ? (
        <p className="text-xs text-danger-400">{error}</p>
      ) : hint ? (
        <p className="text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  )
})

export default Input
