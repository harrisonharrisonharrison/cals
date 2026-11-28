import { useEffect, useMemo, useState } from 'react'
import { useRepo } from '../data/DataProvider'
import { entryToItem, shiftDateKey, toDateKey } from '../lib/nutrition'
import type { Entry, Favorite, FoodItem } from '../lib/schema'

const RECENT_DAYS = 21
const RECENT_LIMIT = 15

const key = (name: string) => name.trim().toLowerCase()

/** Favorites + recently logged foods, for one-tap re-logging without Gemini. */
export function useQuickAdd() {
  const repo = useRepo()
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [recentEntries, setRecentEntries] = useState<Entry[]>([])

  useEffect(() => repo.subscribeFavorites(setFavorites), [repo])
  useEffect(() => {
    const today = toDateKey()
    return repo.subscribeEntries(shiftDateKey(today, -RECENT_DAYS), today, setRecentEntries)
  }, [repo])

  const recents = useMemo(() => {
    const seen = new Set<string>()
    const out: FoodItem[] = []
    for (const e of [...recentEntries].sort((a, b) => b.loggedAt - a.loggedAt)) {
      if (seen.has(key(e.name))) continue
      seen.add(key(e.name))
      out.push(entryToItem(e))
      if (out.length >= RECENT_LIMIT) break
    }
    return out
  }, [recentEntries])

  const favoriteNames = useMemo(() => new Set(favorites.map((f) => key(f.name))), [favorites])

  return {
    favorites,
    recents,
    isFavorite: (item: FoodItem) => favoriteNames.has(key(item.name)),
    toggleFavorite(item: FoodItem) {
      const existing = favorites.find((f) => key(f.name) === key(item.name))
      if (existing) return repo.removeFavorite(existing.id)
      return repo.addFavorite({ ...item, savedAt: Date.now() })
    },
  }
}
