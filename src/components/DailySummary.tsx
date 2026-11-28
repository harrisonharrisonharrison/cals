import { motion } from 'motion/react'
import { progress, type Totals } from '../lib/nutrition'
import type { Goals } from '../lib/schema'
import { spring } from '../styles/motion'
import { EXTRAS, MACROS, NUTRIENT_UI } from './nutrients'
import { AnimatedNumber } from './ui/AnimatedNumber'
import { ProgressBar } from './ui/ProgressBar'
import { Ring } from './ui/Ring'

interface Props {
  totals: Totals
  goals: Goals
}

export function DailySummary({ totals, goals }: Props) {
  const remaining = goals.calories - totals.calories
  const over = remaining < 0

  return (
    <section className="panel p-5">
      <div className="flex items-center gap-5">
        <Ring value={progress(totals.calories, goals.calories, 2)} size={148} stroke={15} color={NUTRIENT_UI.calories.color} colorEnd="var(--accent-2)">
          <div className="text-center">
            <div className="title shine-text text-[36px] leading-none">
              <AnimatedNumber value={Math.abs(remaining)} />
            </div>
            <motion.div
              key={over ? 'over' : 'left'}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`label-caps mt-1.5 text-[10px] ${over ? 'text-over' : 'text-ink-2'}`}
            >
              {over ? 'kcal over' : 'kcal left'}
            </motion.div>
          </div>
        </Ring>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {MACROS.map((f) => (
            <div key={f}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="label-caps text-[11px]" style={{ color: NUTRIENT_UI[f].color }}>
                  {NUTRIENT_UI[f].label}
                </span>
                <span className="tnum text-ink-2">
                  <AnimatedNumber value={totals[f]} className="font-bold text-ink" />
                  <span className="text-ink-3"> / {goals[f]}g</span>
                </span>
              </div>
              <ProgressBar value={progress(totals[f], goals[f], 2)} color={NUTRIENT_UI[f].color} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex justify-between text-sm text-ink-2">
        <span>
          <AnimatedNumber value={totals.calories} className="font-bold text-ink" /> eaten
        </span>
        <span>
          goal <span className="tnum font-bold text-ink">{goals.calories.toLocaleString()}</span>
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {EXTRAS.map((f) => {
          const meta = NUTRIENT_UI[f]
          const p = progress(totals[f], goals[f], 2)
          const over = meta.limit && p > 1
          return (
            <motion.div key={f} layout transition={spring.ui} className="well rounded-control px-3 py-2.5">
              <div className="label-caps text-[10px] text-ink-2">{meta.label}</div>
              <div className={`mt-0.5 text-base leading-tight font-bold ${over ? 'text-over' : ''}`}>
                <AnimatedNumber value={totals[f]} />
                <span className="text-xs font-normal text-ink-3">{meta.unit}</span>
              </div>
              <div className="tnum text-[11px] text-ink-3">
                {meta.limit ? 'max' : 'of'} {goals[f].toLocaleString()}
              </div>
              <div className="mt-2">
                <ProgressBar value={p} color={meta.color} limit={meta.limit} height={6} />
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
