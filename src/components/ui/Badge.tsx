import type { HTMLAttributes } from 'react'

import { cn } from '../../lib/cn'

type Tone = 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
}

const TONES: Record<Tone, string> = {
  primary: 'bg-primary-500/15 text-primary-300 border-primary-500/25',
  accent: 'bg-accent-500/15 text-accent-300 border-accent-500/25',
  success: 'bg-success-500/15 text-success-400 border-success-500/25',
  warning: 'bg-warning-500/15 text-warning-400 border-warning-500/25',
  danger: 'bg-danger-500/15 text-danger-400 border-danger-500/25',
  neutral: 'bg-white/5 text-gray-300 border-white/10',
}

export default function Badge({ tone = 'neutral', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
