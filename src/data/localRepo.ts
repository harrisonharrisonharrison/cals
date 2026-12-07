import type { Entry, Favorite, Goals } from '../lib/schema'
import { EMPTY_TRACKERS, type DayTrackers } from '../lib/trackers'
import type { Backup, Repo } from './repo'

/**
 * Device-only storage used when Firebase isn't configured (local dev / demo).
 * Same contract as the Firestore repo.
 */
const KEY = 'cals:v1'

interface State {
  entries: Entry[]
  favorites: Favorite[]
  goals: Goals | null
  days: Record<string, DayTrackers>
}

const listeners = new Set<() => void>()

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { days: {}, ...(JSON.parse(raw) as Partial<State>) } as State
  } catch {
    /* fall through */
  }
  return { entries: [], favorites: [], goals: null, days: {} }
}

let state = load()

function commit(next: State) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

function watch<T>(select: () => T, cb: (v: T) => void) {
  const run = () => cb(select())
  listeners.add(run)
  run()
  return () => void listeners.delete(run)
}

const id = () => crypto.randomUUID()

export const localRepo: Repo = {
  subscribeEntries: (from, to, cb) =>
    watch(() => state.entries.filter((e) => e.date >= from && e.date <= to), cb),
  async addEntries(entries) {
    commit({ ...state, entries: [...state.entries, ...entries.map((e) => ({ ...e, id: id() }))] })
  },
  async updateEntry(entryId, patch) {
    commit({ ...state, entries: state.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)) })
  },
  async deleteEntry(entryId) {
    commit({ ...state, entries: state.entries.filter((e) => e.id !== entryId) })
  },
  async restoreEntry(entry) {
    commit({ ...state, entries: [...state.entries.filter((e) => e.id !== entry.id), entry] })
  },

  subscribeFavorites: (cb) => watch(() => [...state.favorites].sort((a, b) => b.savedAt - a.savedAt), cb),
  async addFavorite(fav) {
    commit({ ...state, favorites: [...state.favorites, { ...fav, id: id() }] })
  },
  async removeFavorite(favId) {
    commit({ ...state, favorites: state.favorites.filter((f) => f.id !== favId) })
  },

  subscribeGoals: (cb) => watch(() => state.goals, cb),
  async saveGoals(goals) {
    commit({ ...state, goals })
  },

  subscribeDays: (from, to, cb) =>
    watch(() => Object.fromEntries(Object.entries(state.days).filter(([d]) => d >= from && d <= to)), cb),
  async setDayTrackers(date, patch) {
    commit({ ...state, days: { ...state.days, [date]: { ...EMPTY_TRACKERS, ...state.days[date], ...patch } } })
  },

  async exportAll(): Promise<Backup> {
    return { app: 'cals', exportedAt: new Date().toISOString(), ...state }
  },
  async importAll(backup) {
    const byId = new Map(state.entries.map((e) => [e.id, e]))
    backup.entries.forEach((e) => byId.set(e.id, e))
    const favById = new Map(state.favorites.map((f) => [f.id, f]))
    backup.favorites.forEach((f) => favById.set(f.id, f))
    commit({
      entries: [...byId.values()],
      favorites: [...favById.values()],
      goals: backup.goals ?? state.goals,
      days: { ...state.days, ...backup.days },
    })
  },
}
