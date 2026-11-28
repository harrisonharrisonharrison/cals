import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRepo } from '../data/DataProvider'
import { groupByMeal, sumItems, toDateKey } from '../lib/nutrition'
import type { Entry } from '../lib/schema'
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

  const totals = useMemo(() => sumItems(entries), [entries])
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

  return {
    ready,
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
