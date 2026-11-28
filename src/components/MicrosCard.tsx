import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { MICRO_FIELDS, NUTRIENT_META, type MicroField } from '../lib/schema'
import { spring } from '../styles/motion'

interface Props {
  micros: Partial<Record<MicroField, number>>
}

/** Collapsible micronutrient totals. Renders nothing when Gemini gave none. */
export function MicrosCard({ micros }: Props) {
  const [open, setOpen] = useState(false)
  const fields = MICRO_FIELDS.filter((f) => micros[f] !== undefined)
  if (!fields.length) return null

  return (
    <section className="rounded-card bg-surface shadow-card">
      <button className="flex w-full items-center justify-between px-5 py-4" onClick={() => setOpen((o) => !o)}>
        <span className="font-semibold">Micronutrients</span>
        <span className="flex items-center gap-1 text-sm text-ink-2">
          {fields.length} tracked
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
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 px-5 pb-5 text-sm">
              {fields.map((f) => (
                <div key={f} className="flex justify-between">
                  <span className="text-ink-2">{NUTRIENT_META[f].label}</span>
                  <span className="tnum font-medium">
                    {micros[f]!.toLocaleString(undefined, { maximumFractionDigits: 1 })} {NUTRIENT_META[f].unit}
                  </span>
                </div>
              ))}
            </div>
            <p className="px-5 pb-4 text-xs text-ink-3">Estimates only — totals include just the foods Gemini could estimate.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
