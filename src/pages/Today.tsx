import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { DailySummary } from '../components/DailySummary'
import { EntrySheet } from '../components/EntrySheet'
import { MealList } from '../components/MealList'
import { MicrosCard } from '../components/MicrosCard'
import { DailyTrackers } from '../components/DailyTrackers'
import { useToast } from '../components/ui/Toast'
import { useDay } from '../hooks/useDay'
import { formatDateKey, fromDateKey, shiftDateKey, toDateKey } from '../lib/nutrition'
import type { Entry } from '../lib/schema'
import { press, spring } from '../styles/motion'

interface Props {
  date: string
  onDateChange(date: string): void
}

export function Today({ date, onDateChange }: Props) {
  const day = useDay(date)
  const toast = useToast()
  const [editing, setEditing] = useState<Entry | null>(null)
  const [direction, setDirection] = useState(0)
  const today = toDateKey()

  const go = (delta: number) => {
    const next = shiftDateKey(date, delta)
    if (next > today) return
    setDirection(delta)
    onDateChange(next)
  }

  const onSwipe = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) < 60 || Math.abs(info.offset.y) > Math.abs(info.offset.x)) return
    go(info.offset.x > 0 ? -1 : 1)
  }

  const remove = (e: Entry) => {
    void day.deleteEntry(e)
    toast({ message: `Removed ${e.name}`, action: { label: 'Undo', onClick: () => void day.undoDelete() } })
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center justify-between pt-2">
        <motion.button {...press} onClick={() => go(-1)} className="gel gel-neutral grid size-10 place-items-center rounded-full" aria-label="Previous day">
          <ChevronLeft size={20} />
        </motion.button>
        <div className="text-center">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.h1
              key={date}
              custom={direction}
              initial={{ opacity: 0, x: direction * 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -30 }}
              transition={spring.ui}
              className="title shine-text text-3xl"
            >
              {formatDateKey(date, today)}
            </motion.h1>
          </AnimatePresence>
          <div className="text-xs text-ink-2">
            {day.isToday ? fromDateKey(date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : (
              <button className="font-medium text-accent" onClick={() => (setDirection(1), onDateChange(today))}>
                Jump to today
              </button>
            )}
          </div>
        </div>
        <motion.button
          {...press}
          onClick={() => go(1)}
          disabled={day.isToday}
          className="gel gel-neutral grid size-10 place-items-center rounded-full disabled:opacity-30"
          aria-label="Next day"
        >
          <ChevronRight size={20} />
        </motion.button>
      </header>

      <motion.div onPanEnd={onSwipe} style={{ touchAction: 'pan-y' }}>
        <DailySummary totals={day.totals} goals={day.goals} />
      </motion.div>

      <MicrosCard micros={day.totals.micros} />
      <DailyTrackers trackers={day.trackers} onTapWater={day.tapWater} onTapGummy={day.tapGummy} />

      <MealList byMeal={day.byMeal} onDelete={remove} onOpen={setEditing} />

      <EntrySheet entry={editing} onClose={() => setEditing(null)} onSave={day.updateEntry} onDelete={remove} />
    </div>
  )
}
