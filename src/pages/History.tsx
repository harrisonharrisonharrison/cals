import { motion } from 'motion/react'
import { useState } from 'react'
import { MACROS, NUTRIENT_UI } from '../components/nutrients'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { Segmented } from '../components/ui/Segmented'
import { useHistory, type DaySummary } from '../hooks/useHistory'
import { fromDateKey, toDateKey } from '../lib/nutrition'
import { spring } from '../styles/motion'

interface Props {
  onOpenDay(date: string): void
}

export function History({ onOpenDay }: Props) {
  const [range, setRange] = useState<'7' | '30'>('7')
  const h = useHistory(Number(range))

  return (
    <div className="flex flex-col gap-5 pt-2">
      <h1 className="title shine-text text-3xl">History</h1>
      <Segmented options={[{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }]} value={range} onChange={setRange} />

      <section className="panel p-5">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-sm text-ink-2">Avg calories</div>
            <div className="title shine-text text-4xl">
              <AnimatedNumber value={h.average.calories} />
              <span className="ml-1 text-sm font-normal text-ink-2">/ {h.goals.calories.toLocaleString()}</span>
            </div>
          </div>
          <div className="text-right text-sm text-ink-2">
            <div>
              <span className="font-semibold text-ink">{h.onTargetDays}</span> of {h.loggedDays} days
            </div>
            <div className="text-xs">within 10% of goal</div>
          </div>
        </div>
        <CalorieChart days={h.days} goal={h.goals.calories} onOpenDay={onOpenDay} />
      </section>

      <section className="panel p-5">
        <h2 className="label-caps mb-3 text-sm">Average macros</h2>
        <div className="grid grid-cols-3 gap-3">
          {MACROS.map((f) => (
            <div key={f} className="well rounded-control p-3">
              <div className="text-xs font-medium" style={{ color: NUTRIENT_UI[f].color }}>
                {NUTRIENT_UI[f].label}
              </div>
              <div className="mt-1 text-xl font-bold">
                <AnimatedNumber value={h.average[f]} />
                <span className="text-sm font-normal text-ink-3">g</span>
              </div>
              <div className="text-xs text-ink-3">goal {h.goals[f]}g</div>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
          {(['fiber_g', 'sugar_g', 'sodium_mg'] as const).map((f) => (
            <div key={f} className="flex flex-col px-3 text-ink-2">
              <span className="text-xs">{NUTRIENT_UI[f].label}</span>
              <span className="tnum font-semibold text-ink">
                {h.average[f].toLocaleString()}
                {NUTRIENT_UI[f].unit}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function CalorieChart({ days, goal, onOpenDay }: { days: DaySummary[]; goal: number; onOpenDay(d: string): void }) {
  const max = Math.max(goal * 1.25, ...days.map((d) => d.totals.calories))
  const goalPct = (goal / max) * 100
  const dense = days.length > 10
  const today = toDateKey()

  return (
    <div className="relative mt-5 h-44">
      <div className="absolute inset-x-0 border-t border-dashed border-ink-3/60" style={{ bottom: `calc(${goalPct}% * 0.86 + 1.5rem)` }}>
        <span className="absolute -top-4 right-0 text-[10px] text-ink-3">goal</span>
      </div>
      <div className={`flex h-full items-end ${dense ? 'gap-[3px]' : 'gap-2'}`}>
        {days.map((d, i) => {
          const pct = (d.totals.calories / max) * 100
          const over = d.totals.calories > goal * 1.1
          const date = fromDateKey(d.date)
          return (
            <button key={d.date} onClick={() => d.count && onOpenDay(d.date)} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div className="relative flex w-full flex-1 items-end">
                <motion.div
                  className="w-full rounded-t-md rounded-b-sm"
                  style={{
                    background: `linear-gradient(90deg, color-mix(in srgb, ${over ? 'var(--over)' : 'var(--calories)'} 70%, white), ${over ? 'var(--over)' : 'var(--calories)'} 45%, color-mix(in srgb, ${over ? 'var(--over)' : 'var(--calories)'} 60%, black))`,
                    boxShadow: 'inset 0 1px 0 rgb(255 255 255 / 0.5)',
                    opacity: d.date === today ? 1 : 0.85,
                    originY: 1,
                  }}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(pct, d.count ? 2 : 0)}%` }}
                  transition={{ ...spring.fill, delay: i * 0.015 }}
                />
              </div>
              <span className={`h-4 text-[10px] ${d.date === today ? 'font-bold text-ink' : 'text-ink-3'}`}>
                {dense ? (i % 5 === 4 || d.date === today ? date.getDate() : '') : date.toLocaleDateString(undefined, { weekday: 'narrow' })}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
