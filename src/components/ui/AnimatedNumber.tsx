import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

interface Props {
  value: number
  decimals?: number
  className?: string
}

/** Counts smoothly to `value` whenever it changes. */
export function AnimatedNumber({ value, decimals = 0, className }: Props) {
  const reduce = useReducedMotion()
  const mv = useMotionValue(value)
  const [display, setDisplay] = useState(value)

  useMotionValueEvent(mv, 'change', (v) => setDisplay(v))

  useEffect(() => {
    if (reduce) {
      mv.set(value)
      return
    }
    const controls = animate(mv, value, { type: 'spring', stiffness: 80, damping: 20 })
    return () => controls.stop()
  }, [value, reduce, mv])

  const factor = 10 ** decimals
  const shown = Math.round(display * factor) / factor
  return <span className={`tnum ${className ?? ''}`}>{shown.toLocaleString(undefined, { maximumFractionDigits: decimals })}</span>
}
