import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'

/** Variants reutilizables para entradas escalonadas. */
export const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

interface FadeInProps extends HTMLMotionProps<'div'> {
  children: ReactNode
  delay?: number
}

/** Entrada simple fade + slide up. */
export function FadeIn({ children, delay = 0, ...props }: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}

interface StaggerListProps {
  children: ReactNode
  className?: string
}

/** Contenedor que anima a sus hijos en cascada. Usa <Stagger.Item>. */
export function StaggerList({ children, className }: StaggerListProps) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className={className}>
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={fadeUp} transition={{ duration: 0.35, ease: 'easeOut' }} className={className}>
      {children}
    </motion.div>
  )
}
