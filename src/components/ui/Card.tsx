import { forwardRef, type HTMLAttributes } from 'react'

import { cn } from '../../lib/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Resalta el borde y aplica hover (para tarjetas clickeables). */
  interactive?: boolean
  /** Aplica el efecto cristal en lugar del fondo sólido. */
  glass?: boolean
}

const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { interactive = false, glass = false, className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-white/5 shadow-card',
        glass ? 'glass' : 'bg-surface-800',
        interactive &&
          'cursor-pointer transition-all duration-200 hover:border-primary-500/40 hover:shadow-card-hover hover:-translate-y-0.5',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
})

export default Card
