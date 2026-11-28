import { motion } from 'motion/react'
import { spring } from '../../styles/motion'

interface Props {
  value: number
  color: string
  /** For upper limits (sugar/sodium): turn the "over" color past 100%. */
  limit?: boolean
  height?: number
}

/** Gel tube in a recessed well. */
export function ProgressBar({ value, color, limit, height = 10 }: Props) {
  const over = value > 1
  const shown = Math.min(1, Math.max(0, value))
  const c = limit && over ? 'var(--over)' : color
  return (
    <div className="well w-full overflow-hidden rounded-full p-px" style={{ height }}>
      <motion.div
        className="relative h-full overflow-hidden rounded-full"
        style={{
          background: `linear-gradient(180deg, color-mix(in srgb, ${c} 70%, white) 0%, ${c} 55%, color-mix(in srgb, ${c} 70%, black) 100%)`,
          boxShadow: `0 0 6px color-mix(in srgb, ${c} 50%, transparent)`,
          originX: 0,
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: shown }}
        transition={spring.fill}
      >
        <span className="absolute inset-x-1 top-px h-[38%] rounded-full bg-white/50" />
      </motion.div>
    </div>
  )
}
