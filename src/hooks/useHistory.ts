import { useEffect, useMemo, useState } from 'react'
import { useRepo } from '../data/DataProvider'
import { emptyTotals, shiftDateKey, sumItems, toDateKey, type Totals } from '../lib/nutrition'
import type { Entry } from '../lib/schema'
import { gummyItems, type DayTrackers } from '../lib/trackers'
import { useGoals } from './useGoals'

export interface DaySummary {
  date: string
  totals: Totals
  count: number
}

/** Daily totals for the last `days` days (oldest first) + averages over logged days. */
export function useHistory(days: number) {
  const repo = useRepo()
  const { goals } = useGoals()
  const [entries, setEntries] = useState<Entry[]>([])

  const today = toDateKey()
  const from = shiftDateKey(today, -(days - 1))

  const [trackers, setTrackers] = useState<Record<string, DayTrackers>>({})

  useEffect(() => repo.subscribeEntries(from, today, setEntries), [repo, from, today])
  useEffect(() => repo.subscribeDays(from, today, setTrackers), [repo, from, today])

  return useMemo(() => {
    const byDate = new Map<string, Entry[]>()
    for (const e of entries) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e])

    const daysList: DaySummary[] = []
    for (let i = 0; i < days; i++) {
      const date = shiftDateKey(from, i)
      const list = [...(byDate.get(date) ?? []), ...gummyItems(trackers[date]?.gummies ?? 0)]
      daysList.push({ date, totals: list.length ? sumItems(list) : emptyTotals(), count: list.length })
    }

    const logged = daysList.filter((d) => d.count > 0)
    const avg = emptyTotals()
    if (logged.length) {
      for (const k of ['calories', 'protein_g', 'carbs_g', 'fat_g', 'fiber_g', 'sugar_g', 'sodium_mg'] as const) {
        avg[k] = Math.round(logged.reduce((s, d) => s + d.totals[k], 0) / logged.length)
      }
    }
    const onTarget = logged.filter((d) => Math.abs(d.totals.calories - goals.calories) <= goals.calories * 0.1).length

    return { days: daysList, average: avg, loggedDays: logged.length, onTargetDays: onTarget, goals }
  }, [entries, trackers, days, from, goals])
}
