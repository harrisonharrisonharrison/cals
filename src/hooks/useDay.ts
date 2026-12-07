import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRepo } from '../data/DataProvider'
import { groupByMeal, sumItems, toDateKey } from '../lib/nutrition'
import type { Entry } from '../lib/schema'
import { EMPTY_TRACKERS, GUMMY_SLOTS, WATER_SLOTS, gummyItems, tapSlot, type DayTrackers } from '../lib/trackers'
import { useGoals } from './useGoals'

/** Everything the "day" screen needs: entries, totals, goals, actions. */
export function useDay(date: string) {
  const repo = useRepo()
  const { goals } = useGoals()
  const [entries, setEntries] = useState<Entry[]>([])
  const [ready, setReady] = useState(false)
  const lastDeleted = useRef<Entry | null>(null)

  useEffect(() => {
    setReady(false)
    return repo.subscribeEntries(date, date, (e) => {
      setEntries(e)
      setReady(true)
    })
  }, [repo, date])

  const [trackers, setTrackers] = useState<DayTrackers>(EMPTY_TRACKERS)
  useEffect(() => {
    setTrackers(EMPTY_TRACKERS)
    return repo.subscribeDays(date, date, (days) => setTrackers(days[date] ?? EMPTY_TRACKERS))
  }, [repo, date])

  // Gummies count toward the day's nutrients like any logged food.
  const totals = useMemo(() => sumItems([...entries, ...gummyItems(trackers.gummies)]), [entries, trackers.gummies])
  const byMeal = useMemo(() => groupByMeal(entries), [entries])

  const deleteEntry = useCallback(
    (entry: Entry) => {
      lastDeleted.current = entry
      return repo.deleteEntry(entry.id)
    },
    [repo],
  )

  const undoDelete = useCallback(() => {
    const e = lastDeleted.current
    lastDeleted.current = null
    return e ? repo.restoreEntry(e) : Promise.resolve()
  }, [repo])

  const updateEntry = useCallback(
    (id: string, patch: Partial<Omit<Entry, 'id'>>) => repo.updateEntry(id, patch),
    [repo],
  )

  /** Tap the icon at `index`: an empty one fills the next slot, a lit one empties the last. */
  const tapWater = useCallback(
    (index: number) => repo.setDayTrackers(date, { water: tapSlot(trackers.water, index, WATER_SLOTS) }),
    [repo, date, trackers.water],
  )
  const tapGummy = useCallback(
    (index: number) => repo.setDayTrackers(date, { gummies: tapSlot(trackers.gummies, index, GUMMY_SLOTS) }),
    [repo, date, trackers.gummies],
  )

  return {
    ready,
    trackers,
    tapWater,
    tapGummy,
    entries,
    totals,
    goals,
    byMeal,
    isToday: date === toDateKey(),
    deleteEntry,
    undoDelete,
    updateEntry,
  }
}
