import type { Transition } from 'motion/react'

/** Motion tokens — tweak feel app-wide from here. */
export const spring = {
  /** Default UI movement: sheets, cards, tabs. */
  ui: { type: 'spring', stiffness: 420, damping: 38 } satisfies Transition,
  /** Softer, for progress rings/bars filling. */
  fill: { type: 'spring', stiffness: 90, damping: 20, mass: 0.9 } satisfies Transition,
  /** Snappy taps. */
  tap: { type: 'spring', stiffness: 700, damping: 30 } satisfies Transition,
}

export const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

/** Gentle press feedback for any tappable surface. */
export const press = { whileTap: { scale: 0.96 }, transition: spring.tap }
