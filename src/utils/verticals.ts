/**
 * Etiquetas legibles para verticales profesionales.
 *
 * Internamente el enum es (dev, qa, cybersec, pm, data) por razones históricas,
 * pero en la UI mostramos nombres profesionales.
 */
import { Code2, FlaskConical, Settings, ShieldCheck, ClipboardList, type LucideIcon } from 'lucide-react'

import type { Vertical } from '../types'

export const VERTICAL_LABELS: Record<Vertical, string> = {
  dev: 'Software',
  qa: 'QA',
  cybersec: 'Cybersecurity',
  pm: 'Product',
  data: 'DevOps',
}

// Iconos lucide por vertical (reemplazan los emojis en la UI moderna)
export const VERTICAL_ICONS: Record<Vertical, LucideIcon> = {
  dev: Code2,
  qa: FlaskConical,
  cybersec: ShieldCheck,
  pm: ClipboardList,
  data: Settings,
}

export const VERTICAL_EMOJIS: Record<Vertical, string> = {
  dev: '🧑‍💻',
  qa: '🧪',
  cybersec: '🔒',
  pm: '📋',
  data: '⚙️',
}

export const VERTICAL_DESCRIPTIONS: Record<Vertical, string> = {
  dev: 'Software engineer / developer',
  qa: 'QA engineer / tester',
  cybersec: 'Security engineer / pentester',
  pm: 'Product / project manager',
  data: 'DevOps / SRE / infrastructure',
}

// Orden en el que mostramos las opciones (los más comunes primero)
export const VERTICAL_ORDER: Vertical[] = ['dev', 'qa', 'cybersec', 'pm', 'data']

export function verticalLabel(v: Vertical | null | undefined): string {
  if (!v) return ''
  return VERTICAL_LABELS[v] ?? v
}
