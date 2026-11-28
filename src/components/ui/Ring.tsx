import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { spring } from '../../styles/motion'

interface Props {
  /** Fraction of goal. Values above 1 draw an overflow lap in the "over" color. */
  value: number
  size: number
  stroke: number
  color: string
  /** Darker end of the gel gradient. Defaults to a shaded `color`. */
  colorEnd?: string
  overColor?: string
  children?: ReactNode
  className?: string
}

/** Glossy gel progress ring with an outer glow and a glass center. */
export function Ring({ value, size, stroke, color, colorEnd, overColor = 'var(--over)', children, className }: Props) {
  const id = useId().replace(/:/g, '')
  const r = (size - stroke) / 2
  const c = size / 2
  const over = value > 1.0001
  const fill = Math.min(1, Math.max(0, value))
  const overflow = over ? Math.min(1, value - 1) : 0
  const end = colorEnd ?? `color-mix(in srgb, ${color} 55%, black)`

  return (
    <div className={`relative grid place-items-center ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90 overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`color-mix(in srgb, ${color} 75%, white)`} />
            <stop offset="0.5" stopColor={color} />
            <stop offset="1" stopColor={end} />
          </linearGradient>
          <radialGradient id={`d${id}`} cx="35%" cy="50%" r="70%">
            <stop offset="0" stopColor="white" stopOpacity="0.16" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* recessed track */}
        <circle cx={c} cy={c} r={r} fill="none" stroke="rgb(0 0 0 / 0.22)" strokeWidth={stroke + 2} />
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        {/* glass center */}
        <circle cx={c} cy={c} r={r - stroke / 2 - 3} fill={`url(#d${id})`} stroke="rgb(255 255 255 / 0.12)" />
        <motion.circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={`url(#g${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px color-mix(in srgb, ${color} 60%, transparent))` }}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: fill, opacity: fill === 0 ? 0 : 1 }}
          transition={spring.fill}
        />
        {/* specular highlight riding on the gel */}
        <motion.circle
          cx={c}
          cy={c}
          r={r + stroke * 0.22}
          fill="none"
          stroke="white"
          strokeOpacity={0.45}
          strokeWidth={Math.max(1.5, stroke * 0.18)}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: fill * 0.96, opacity: fill === 0 ? 0 : 1 }}
          transition={spring.fill}
        />
        <motion.circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={overColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${overColor})` }}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: overflow, opacity: overflow ? 1 : 0 }}
          transition={spring.fill}
        />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}
