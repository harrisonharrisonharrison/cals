import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, SlidersHorizontal, Star, X } from 'lucide-react'
import { useId, useState } from 'react'
import { scaleItem } from '../lib/nutrition'
import type { FoodItem, NutrientField } from '../lib/schema'
import { press, spring } from '../styles/motion'
import { NUTRIENT_UI } from './nutrients'
import { AnimatedNumber } from './ui/AnimatedNumber'

const PORTIONS = [0.5, 1, 1.5, 2]
const EDITABLE: NutrientField[] = ['calories', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g', 'sugar_g', 'sodium_mg']

interface Props {
  /** The ×1 item; nutrient edits apply here. */
  item: FoodItem
  multiplier: number
  onChange(item: FoodItem, multiplier: number): void
  favorite?: boolean
  onToggleFavorite?(): void
  onRemove?(): void
}

export function ItemEditor({ item, multiplier, onChange, favorite, onToggleFavorite, onRemove }: Props) {
  const [editing, setEditing] = useState(false)
  const uid = useId()
  const scaled = scaleItem(item, multiplier)
  const setMult = (m: number) => onChange(item, Math.max(0.25, Math.round(m * 4) / 4))

  return (
    <motion.div layout transition={spring.ui} className="rounded-card border border-line bg-surface p-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <input
            value={item.name}
            onChange={(e) => onChange({ ...item, name: e.target.value }, multiplier)}
            className="w-full truncate bg-transparent font-semibold outline-none"
            aria-label="Food name"
          />
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-2">
            {item.serving && <span>{item.serving}</span>}
            {item.confidence && <ConfidenceBadge level={item.confidence} />}
          </div>
        </div>
        {onToggleFavorite && (
          <motion.button {...press} onClick={onToggleFavorite} className="grid size-9 place-items-center rounded-full" aria-label="Favorite">
            <motion.span animate={{ scale: favorite ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
              <Star size={20} className={favorite ? 'fill-carbs text-carbs' : 'text-ink-3'} />
            </motion.span>
          </motion.button>
        )}
        {onRemove && (
          <motion.button {...press} onClick={onRemove} className="grid size-9 place-items-center rounded-full text-ink-3" aria-label="Remove">
            <X size={20} />
          </motion.button>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between">
        <div>
          <span className="text-3xl font-bold tracking-tight">
            <AnimatedNumber value={scaled.calories} />
          </span>
          <span className="ml-1 text-sm text-ink-2">kcal</span>
        </div>
        <div className="tnum flex gap-3 text-sm font-medium">
          {(['protein_g', 'carbs_g', 'fat_g'] as const).map((f) => (
            <span key={f} style={{ color: NUTRIENT_UI[f].color }}>
              {NUTRIENT_UI[f].short} <AnimatedNumber value={scaled[f]} />
            </span>
          ))}
        </div>
      </div>

      {/* Portion */}
      <div className="mt-4 flex items-center gap-1.5">
        {PORTIONS.map((p) => (
          <motion.button
            key={p}
            {...press}
            onClick={() => setMult(p)}
            className={`relative flex-1 rounded-full py-2 text-sm font-semibold ${multiplier === p ? 'text-accent-ink' : 'bg-surface-2 text-ink-2'}`}
          >
            {multiplier === p && <motion.span layoutId={`portion-${uid}`} className="absolute inset-0 rounded-full bg-accent" transition={spring.ui} />}
            <span className="relative">×{p}</span>
          </motion.button>
        ))}
        <div className="ml-1 flex items-center rounded-full bg-surface-2">
          <motion.button {...press} onClick={() => setMult(multiplier - 0.25)} className="grid size-9 place-items-center" aria-label="Less">
            <Minus size={16} />
          </motion.button>
          <span className={`tnum w-9 text-center text-sm font-semibold ${PORTIONS.includes(multiplier) ? 'text-ink-3' : 'text-accent'}`}>
            {multiplier}
          </span>
          <motion.button {...press} onClick={() => setMult(multiplier + 0.25)} className="grid size-9 place-items-center" aria-label="More">
            <Plus size={16} />
          </motion.button>
        </div>
      </div>

      <button onClick={() => setEditing((e) => !e)} className="mt-3 flex items-center gap-1.5 text-sm font-medium text-ink-2">
        <SlidersHorizontal size={14} />
        {editing ? 'Done editing' : 'Adjust numbers'}
      </button>

      <AnimatePresence initial={false}>
        {editing && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={spring.ui}
            className="overflow-hidden"
          >
            <p className="mt-3 mb-2 text-xs text-ink-3">Values for ×1 portion.</p>
            <div className="grid grid-cols-2 gap-2">
              {EDITABLE.map((f) => (
                <label key={f} className="flex items-center justify-between rounded-control bg-surface-2 px-3 py-2">
                  <span className="text-sm text-ink-2">{NUTRIENT_UI[f].label}</span>
                  <span className="flex items-baseline gap-1">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      value={item[f] ?? ''}
                      placeholder="–"
                      onChange={(e) => {
                        const v = e.target.value === '' ? undefined : Math.max(0, Number(e.target.value))
                        onChange({ ...item, [f]: f === 'calories' || f === 'protein_g' || f === 'carbs_g' || f === 'fat_g' ? (v ?? 0) : v }, multiplier)
                      }}
                      className="tnum w-16 bg-transparent text-right font-semibold outline-none"
                    />
                    <span className="text-xs text-ink-3">{NUTRIENT_UI[f].unit}</span>
                  </span>
                </label>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function ConfidenceBadge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const color = level === 'high' ? 'var(--fiber)' : level === 'medium' ? 'var(--carbs)' : 'var(--over)'
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 font-medium">
      <span className="size-1.5 rounded-full" style={{ background: color }} />
      {level} confidence
    </span>
  )
}
