import { useCallback } from 'react'
import { useRepo } from '../data/DataProvider'
import { scaleItem } from '../lib/nutrition'
import type { FoodItem, Meal } from '../lib/schema'

export interface LogItem {
  /** The ×1 item. */
  item: FoodItem
  multiplier: number
}

/** Returns a function that logs items (with portions applied) into a given day + meal. */
export function useLogItems() {
  const repo = useRepo()
  return useCallback(
    (items: LogItem[], meal: Meal, date: string) => {
      const now = Date.now()
      return repo.addEntries(
        items.map(({ item, multiplier }, i) => ({
          ...scaleItem(item, multiplier),
          date,
          meal,
          loggedAt: now + i,
          multiplier,
        })),
      )
    },
    [repo],
  )
}
