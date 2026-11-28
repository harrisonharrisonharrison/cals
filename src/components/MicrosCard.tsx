import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { percentDV } from '../lib/nutrition'
import { DAILY_VALUES, LIMIT_MICROS, MICRO_FIELDS, NUTRIENT_META, type MicroField } from '../lib/schema'
import { spring } from '../styles/motion'
import { ProgressBar } from './ui/ProgressBar'

interface Props {
  micros: Partial<Record<MicroField, number>>
}

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 1 })

/** Collapsible micronutrient totals with % Daily Value. Renders nothing when Gemini gave none. */
export function MicrosCard({ micros }: Props) {
  const [open, setOpen] = useState(false)
  const rows = MICRO_FIELDS.filter((f) => micros[f] !== undefined)
    .map((f) => ({ f, value: micros[f]!, dv: percentDV(f, micros[f]!), limit: LIMIT_MICROS.has(f) }))
    .sort((a, b) => b.dv - a.dv)
  if (!rows.length) return null

  const preview = rows
    .filter((r) => !r.limit)
    .slice(0, 2)
    .map((r) => `${NUTRIENT_META[r.f].label} ${r.dv}%`)
    .join(' · ')

  return (
    <section className="rounded-card bg-surface shadow-card">
      <button className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left" onClick={() => setOpen((o) => !o)}>
        <span className="min-w-0">
          <span className="block font-semibold">Micronutrients</span>
          {!open && preview && <span className="tnum block truncate text-xs text-ink-2">{preview}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-sm text-ink-2">
          {rows.length} tracked
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring.ui}>
            <ChevronDown size={18} />
          </motion.span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring.ui}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-3 px-5 pb-4">
              <div className="flex justify-between text-[11px] text-ink-3">
                <span className="font-medium uppercase">Nutrient</span>
                <span className="font-medium uppercase">% Daily Value</span>
              </div>
              {rows.map(({ f, value, dv, limit }) => (
                <div key={f}>
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span>
                      {NUTRIENT_META[f].label}
                      <span className="tnum ml-2 text-xs text-ink-3">
                        {fmt(value)} / {fmt(DAILY_VALUES[f])} {NUTRIENT_META[f].unit}
                        {limit && ' max'}
                      </span>
                    </span>
                    <span className={`tnum font-bold ${limit && dv > 100 ? 'text-over' : ''}`}>{dv}%</span>
                  </div>
                  <ProgressBar value={dv / 100} color={limit ? 'var(--sodium)' : 'var(--fiber)'} limit={limit} height={8} />
                </div>
              ))}
            </div>
            <p className="px-5 pb-4 text-xs text-ink-3">
              Estimates. %DV uses FDA label values, and only counts foods Gemini could estimate.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
