import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { spring } from '../../styles/motion'

interface Props {
  /** Fraction of goal. Values above 1 draw a full ring in the "over" color. */
  value: number
  size: number
  stroke: number
  color: string
  overColor?: string
  children?: ReactNode
  className?: string
}

export function Ring({ value, size, stroke, color, overColor = 'var(--over)', children, className }: Props) {
  const r = (size - stroke) / 2
  const over = value > 1.0001
  const fill = Math.min(1, Math.max(0, value))
  // Overflow lap: how far past 100% we are, drawn on top in the over color.
  const overflow = over ? Math.min(1, value - 1) : 0

  return (
    <div className={`relative grid place-items-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 absolute inset-0" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: fill, opacity: fill === 0 ? 0 : 1 }}
          transition={spring.fill}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={overColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: overflow, opacity: overflow ? 1 : 0 }}
          transition={spring.fill}
        />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}
