import { motion } from 'motion/react'
import { useId, type ReactNode } from 'react'
import { FIBER_GUMMY, GUMMY_SLOTS, WATER_SLOTS, type DayTrackers } from '../lib/trackers'
import { spring } from '../styles/motion'

interface Props {
  trackers: DayTrackers
  onTapWater(index: number): void
  onTapGummy(index: number): void
}

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 1 })

/** Two tap rows under the micros: water bottles (blue) and fiber gummies (orange). */
export function DailyTrackers({ trackers, onTapWater, onTapGummy }: Props) {
  const { water, gummies } = trackers
  return (
    <section className="panel flex flex-col gap-4 px-5 py-4">
      <TrackerRow
        label="Water"
        detail={`${water} / ${WATER_SLOTS} bottles`}
        lit={water > 0}
        color="var(--water)"
      >
        {Array.from({ length: WATER_SLOTS }, (_, i) => (
          <Slot key={i} filled={i < water} next={i === water} label={`Water bottle ${i + 1}`} onTap={() => onTapWater(i)}>
            <Bottle filled={i < water} />
          </Slot>
        ))}
      </TrackerRow>

      <div className="h-px bg-line" />

      <TrackerRow
        label="Fiber gummies"
        detail={gummies ? `${gummies} · +${fmt(FIBER_GUMMY.fiber_g! * gummies)} g fiber` : `0 / ${GUMMY_SLOTS}`}
        lit={gummies > 0}
        color="var(--gummy)"
      >
        {Array.from({ length: GUMMY_SLOTS }, (_, i) => (
          <Slot key={i} filled={i < gummies} next={i === gummies} label={`Fiber gummy ${i + 1}`} onTap={() => onTapGummy(i)} squish>
            <Gummy filled={i < gummies} />
          </Slot>
        ))}
      </TrackerRow>
    </section>
  )
}

function TrackerRow({ label, detail, lit, color, children }: { label: string; detail: string; lit: boolean; color: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="label-caps text-sm">{label}</span>
        <span className="tnum text-sm font-semibold transition-colors" style={{ color: lit ? color : 'var(--ink-3)' }}>
          {detail}
        </span>
      </div>
      <div className="flex items-end justify-between">{children}</div>
    </div>
  )
}

function Slot({
  filled,
  next,
  label,
  onTap,
  squish,
  children,
}: {
  filled: boolean
  next: boolean
  label: string
  onTap(): void
  squish?: boolean
  children: ReactNode
}) {
  // Pop when lit; gummies get a jelly squash instead.
  const pop = squish ? { scaleX: [1, 1.22, 0.92, 1], scaleY: [1, 0.8, 1.08, 1] } : { scale: [1, 1.16, 1] }
  return (
    <motion.button
      type="button"
      aria-label={`${label}, ${filled ? 'filled' : 'empty'}`}
      aria-pressed={filled}
      onClick={onTap}
      whileTap={{ scale: 0.88 }}
      transition={spring.tap}
      className="grid place-items-center px-0.5 py-1 [-webkit-tap-highlight-color:transparent]"
      style={{ opacity: filled || next ? 1 : 0.6 }}
    >
      <motion.span
        initial={false}
        animate={filled ? pop : { scale: 1 }}
        transition={{ duration: 0.38, ease: 'easeOut' }}
        className="block origin-bottom"
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

const BOTTLE_BODY = 'M9 6h6v2.5c0 1.6 5 2.8 5 6.5v20a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V15c0-3.7 5-4.9 5-6.5Z'

function Bottle({ filled }: { filled: boolean }) {
  const id = useId()
  return (
    <svg
      viewBox="0 0 24 40"
      width={24}
      height={40}
      style={{ filter: filled ? 'drop-shadow(0 0 5px var(--water))' : undefined, transition: 'filter .3s' }}
      aria-hidden
    >
      <defs>
        <clipPath id={`${id}c`}>
          <path d={BOTTLE_BODY} />
        </clipPath>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'white', stopOpacity: 0.55 }} />
          <stop offset="0.25" style={{ stopColor: 'var(--water)' }} />
          <stop offset="1" style={{ stopColor: 'var(--water)', stopOpacity: 0.85 }} />
        </linearGradient>
      </defs>
      {/* Cap */}
      <rect x="8" y="1.5" width="8" height="4.5" rx="1.2" style={{ fill: filled ? 'var(--water)' : 'var(--ink-3)' }} />
      {/* Glass */}
      <path d={BOTTLE_BODY} style={{ fill: 'var(--surface-2)' }} />
      {/* Water rising */}
      <g clipPath={`url(#${id}c)`}>
        <motion.rect
          x="0"
          width="24"
          height="40"
          initial={false}
          animate={{ y: filled ? 12 : 40 }}
          transition={spring.fill}
          fill={`url(#${id}g)`}
        />
        {/* Label band */}
        <rect x="0" y="22" width="24" height="6" style={{ fill: 'white', opacity: filled ? 0.28 : 0.08 }} />
      </g>
      <path
        d={BOTTLE_BODY}
        style={{ fill: 'none', stroke: filled ? 'var(--water)' : 'var(--ink-3)', strokeWidth: 1.3, transition: 'stroke .3s' }}
      />
      {/* Shine streak */}
      <rect x="6.2" y="15" width="1.8" height="18" rx="0.9" style={{ fill: 'white', opacity: filled ? 0.7 : 0.25 }} />
    </svg>
  )
}

/** A gummy bear built from overlapping shapes; group opacity keeps overlaps seamless. */
function Gummy({ filled }: { filled: boolean }) {
  const id = useId()
  const fill = filled ? `url(#${id}g)` : 'var(--ink-3)'
  return (
    <svg
      viewBox="0 0 32 40"
      width={32}
      height={40}
      style={{ filter: filled ? 'drop-shadow(0 0 6px var(--gummy))' : undefined, transition: 'filter .3s' }}
      aria-hidden
    >
      <defs>
        <radialGradient id={`${id}g`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" style={{ stopColor: 'white', stopOpacity: 0.9 }} />
          <stop offset="0.25" style={{ stopColor: 'var(--gummy)' }} />
          <stop offset="1" style={{ stopColor: 'var(--gummy)', stopOpacity: 0.9 }} />
        </radialGradient>
      </defs>
      <g style={{ fill, opacity: filled ? 0.95 : 0.35 }}>
        <circle cx="9.5" cy="6.5" r="3.4" />
        <circle cx="22.5" cy="6.5" r="3.4" />
        <ellipse cx="16" cy="12" rx="8" ry="7" />
        <ellipse cx="16" cy="27" rx="8.5" ry="9.5" />
        <ellipse cx="7.5" cy="22.5" rx="3.2" ry="4.6" transform="rotate(-35 7.5 22.5)" />
        <ellipse cx="24.5" cy="22.5" rx="3.2" ry="4.6" transform="rotate(35 24.5 22.5)" />
        <ellipse cx="10" cy="35" rx="4.2" ry="3.6" />
        <ellipse cx="22" cy="35" rx="4.2" ry="3.6" />
      </g>
      {/* Jelly highlights */}
      <ellipse cx="12.5" cy="9" rx="2.6" ry="1.5" transform="rotate(-25 12.5 9)" style={{ fill: 'white', opacity: filled ? 0.75 : 0.3 }} />
      <ellipse cx="12" cy="24" rx="1.6" ry="3.8" style={{ fill: 'white', opacity: filled ? 0.4 : 0.15 }} />
    </svg>
  )
}
