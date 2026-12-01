import { AnimatePresence, motion } from 'motion/react'
import { Utensils } from 'lucide-react'
import { MEALS, type Entry, type Meal } from '../lib/schema'
import { sumItems } from '../lib/nutrition'
import { spring } from '../styles/motion'
import { MEAL_LABEL } from './nutrients'
import { SwipeRow } from './ui/SwipeRow'
import { ConfidenceBadges } from './ConfidenceBadges'

interface Props {
  byMeal: Record<Meal, Entry[]>
  onDelete(e: Entry): void
  onOpen(e: Entry): void
}

export function MealList({ byMeal, onDelete, onOpen }: Props) {
  const meals = MEALS.filter((m) => byMeal[m].length)

  if (!meals.length) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-10 text-center text-ink-2">
        <div className="gel gel-neutral mx-auto grid size-16 place-items-center rounded-full text-ink-2"><Utensils size={28} /></div>
        <p className="title mt-3 text-lg text-ink">Nothing logged yet</p>
        <p className="mt-1 text-sm">Tap + and paste what Gemini gives you.</p>
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <AnimatePresence initial={false}>
        {meals.map((meal) => (
          <motion.section key={meal} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring.ui}>
            <div className="mb-2 flex items-baseline justify-between px-1">
              <h3 className="label-caps text-sm">{MEAL_LABEL[meal]}</h3>
              <span className="tnum text-sm text-ink-2">{sumItems(byMeal[meal]).calories.toLocaleString()} kcal</span>
            </div>
            <div className="flex flex-col gap-2">
              <AnimatePresence initial={false}>
                {byMeal[meal].map((e) => (
                  <motion.div
                    key={e.id}
                    layout
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, height: 0, marginTop: -8 }}
                    transition={spring.ui}
                  >
                    <SwipeRow onDelete={() => onDelete(e)} onTap={() => onOpen(e)}>
                      <EntryRow entry={e} />
                    </SwipeRow>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  )
}

function EntryRow({ entry }: { entry: Entry }) {
  return (
    <div className="flex cursor-pointer items-center gap-3 px-4 py-3 select-none">
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium">{entry.name}</div>
        <div className="mt-0.5 flex items-center gap-2.5 text-xs text-ink-2">
          {entry.serving && <span className="truncate">{entry.serving}{entry.multiplier !== 1 && ` ×${entry.multiplier}`}</span>}
          <ConfidenceBadges item={entry} compact />
        </div>
        <div className="tnum mt-1 flex gap-3 text-xs font-medium">
          <span style={{ color: 'var(--protein)' }}>P {Math.round(entry.protein_g)}</span>
          <span style={{ color: 'var(--carbs)' }}>C {Math.round(entry.carbs_g)}</span>
          <span style={{ color: 'var(--fat)' }}>F {Math.round(entry.fat_g)}</span>
        </div>
      </div>
      <div className="tnum text-right">
        <div className="title text-lg leading-none">{entry.calories.toLocaleString()}</div>
        <div className="text-[11px] text-ink-3">kcal</div>
      </div>
    </div>
  )
}
