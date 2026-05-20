import { Loader2 } from 'lucide-react'

import { cn } from '../../lib/cn'

interface SpinnerProps {
  className?: string
  label?: string
}

/** Spinner centrado a pantalla completa con mensaje opcional. */
export function FullPageSpinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-gray-400">
      <Loader2 className="w-7 h-7 animate-spin text-primary-400" />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function Spinner({ className }: SpinnerProps) {
  return <Loader2 className={cn('w-5 h-5 animate-spin text-primary-400', className)} />
}

/** Tres puntos en bounce, para "AI is speaking…" y estados de espera. */
export function DotsLoader({ inline = false }: { inline?: boolean }) {
  const size = inline ? 'w-1.5 h-1.5' : 'w-2.5 h-2.5'
  return (
    <span className="inline-flex gap-1.5">
      <span className={cn(size, 'bg-primary-400 rounded-full animate-bounce')} style={{ animationDelay: '0ms' }} />
      <span className={cn(size, 'bg-primary-400 rounded-full animate-bounce')} style={{ animationDelay: '150ms' }} />
      <span className={cn(size, 'bg-primary-400 rounded-full animate-bounce')} style={{ animationDelay: '300ms' }} />
    </span>
  )
}
