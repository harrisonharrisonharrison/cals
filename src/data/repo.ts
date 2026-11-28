import type { Entry, Favorite, Goals } from '../lib/schema'

export type Unsubscribe = () => void

export interface Backup {
  app: 'cals'
  exportedAt: string
  entries: Entry[]
  favorites: Favorite[]
  goals: Goals | null
}

/**
 * Storage contract used by every hook. UI code never talks to Firestore or
 * localStorage directly — swap implementations without touching components.
 */
export interface Repo {
  /** Entries whose date is within [from, to] inclusive (YYYY-MM-DD). */
  subscribeEntries(from: string, to: string, cb: (entries: Entry[]) => void): Unsubscribe
  addEntries(entries: Omit<Entry, 'id'>[]): Promise<void>
  updateEntry(id: string, patch: Partial<Omit<Entry, 'id'>>): Promise<void>
  deleteEntry(id: string): Promise<void>
  /** Re-insert a previously deleted entry with the same id (undo). */
  restoreEntry(entry: Entry): Promise<void>

  subscribeFavorites(cb: (favs: Favorite[]) => void): Unsubscribe
  addFavorite(fav: Omit<Favorite, 'id'>): Promise<void>
  removeFavorite(id: string): Promise<void>

  subscribeGoals(cb: (goals: Goals | null) => void): Unsubscribe
  saveGoals(goals: Goals): Promise<void>

  exportAll(): Promise<Backup>
  importAll(backup: Backup): Promise<void>
}

/** Firestore rejects `undefined` values; strip them recursively. */
export function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) return obj.map(stripUndefined) as T
  if (obj && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, stripUndefined(v)]),
    ) as T
  }
  return obj
}
