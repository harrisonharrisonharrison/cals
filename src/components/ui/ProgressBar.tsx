import { motion } from 'motion/react'
import { spring } from '../../styles/motion'

interface Props {
  value: number
  color: string
  /** For upper limits (sugar/sodium): turn the "over" color past 100%. */
  limit?: boolean
  height?: number
}

export function ProgressBar({ value, color, limit, height = 8 }: Props) {
  const over = value > 1
  const shown = Math.min(1, Math.max(0, value))
  return (
    <div className="w-full overflow-hidden rounded-full bg-surface-2" style={{ height }}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: limit && over ? 'var(--over)' : color, originX: 0 }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: shown }}
        transition={spring.fill}
      />
    </div>
  )
}
