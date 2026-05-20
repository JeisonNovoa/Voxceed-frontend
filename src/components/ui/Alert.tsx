import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'

type Tone = 'info' | 'success' | 'warning' | 'error'

interface AlertProps {
  tone?: Tone
  children: ReactNode
  className?: string
}

const CONFIG: Record<Tone, { icon: typeof Info; classes: string }> = {
  info: { icon: Info, classes: 'bg-primary-500/10 border-primary-500/25 text-primary-200' },
  success: { icon: CheckCircle2, classes: 'bg-success-500/10 border-success-500/25 text-success-400' },
  warning: { icon: AlertTriangle, classes: 'bg-warning-500/10 border-warning-500/25 text-warning-300' },
  error: { icon: XCircle, classes: 'bg-danger-500/10 border-danger-500/25 text-danger-300' },
}

export default function Alert({ tone = 'info', children, className }: AlertProps) {
  const { icon: Icon, classes } = CONFIG[tone]
  return (
    <div className={cn('flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm', classes, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}
