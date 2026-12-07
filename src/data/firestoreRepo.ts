import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import type { Entry, Favorite, Goals } from '../lib/schema'
import { EMPTY_TRACKERS, type DayTrackers } from '../lib/trackers'
import { stripUndefined, type Backup, type Repo } from './repo'

/**
 * Layout: users/{uid}/entries/{id}, users/{uid}/favorites/{id},
 * users/{uid}/settings/goals, users/{uid}/days/{date} (water/gummy counters).
 * Security rules restrict each tree to its owner.
 */
export function createFirestoreRepo(db: Firestore, uid: string): Repo {
  const entriesCol = collection(db, 'users', uid, 'entries')
  const favoritesCol = collection(db, 'users', uid, 'favorites')
  const goalsDoc = doc(db, 'users', uid, 'settings', 'goals')
  const daysCol = collection(db, 'users', uid, 'days')
  const toTrackers = (d: { data(): unknown }): DayTrackers => ({ ...EMPTY_TRACKERS, ...(d.data() as Partial<DayTrackers>) })

  const withId = <T>(d: { id: string; data(): unknown }) => ({ ...(d.data() as object), id: d.id }) as T

  return {
    subscribeEntries(from, to, cb) {
      const q = query(entriesCol, where('date', '>=', from), where('date', '<=', to))
      return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Entry>(d))))
    },
    async addEntries(entries) {
      const batch = writeBatch(db)
      for (const e of entries) batch.set(doc(entriesCol), stripUndefined(e))
      // Don't await server ack: the write is applied locally immediately and
      // syncs when online. Awaiting would hang while offline.
      void batch.commit()
    },
    async updateEntry(id, patch) {
      void updateDoc(doc(entriesCol, id), stripUndefined(patch))
    },
    async deleteEntry(id) {
      void deleteDoc(doc(entriesCol, id))
    },
    async restoreEntry(entry) {
      const { id, ...data } = entry
      void setDoc(doc(entriesCol, id), stripUndefined(data))
    },

    subscribeFavorites(cb) {
      const q = query(favoritesCol, orderBy('savedAt', 'desc'))
      return onSnapshot(q, (snap) => cb(snap.docs.map((d) => withId<Favorite>(d))))
    },
    async addFavorite(fav) {
      void addDoc(favoritesCol, stripUndefined(fav))
    },
    async removeFavorite(id) {
      void deleteDoc(doc(favoritesCol, id))
    },

    subscribeGoals(cb) {
      return onSnapshot(goalsDoc, (snap) => cb(snap.exists() ? (snap.data() as Goals) : null))
    },
    async saveGoals(goals) {
      void setDoc(goalsDoc, goals)
    },

    subscribeDays(from, to, cb) {
      const q = query(daysCol, where('date', '>=', from), where('date', '<=', to))
      return onSnapshot(q, (snap) => cb(Object.fromEntries(snap.docs.map((d) => [d.id, toTrackers(d)]))))
    },
    async setDayTrackers(date, patch) {
      void setDoc(doc(daysCol, date), { ...patch, date }, { merge: true })
    },

    async exportAll(): Promise<Backup> {
      const [entries, favorites, goals, days] = await Promise.all([
        getDocs(entriesCol),
        getDocs(favoritesCol),
        getDoc(goalsDoc),
        getDocs(daysCol),
      ])
      return {
        app: 'cals',
        exportedAt: new Date().toISOString(),
        entries: entries.docs.map((d) => withId<Entry>(d)),
        favorites: favorites.docs.map((d) => withId<Favorite>(d)),
        goals: goals.exists() ? (goals.data() as Goals) : null,
        days: Object.fromEntries(days.docs.map((d) => [d.id, toTrackers(d)])),
      }
    },
    async importAll(backup) {
      // Batches cap at 500 writes.
      const writes: [ReturnType<typeof doc>, object][] = [
        ...backup.entries.map(({ id, ...d }) => [doc(entriesCol, id), d] as [ReturnType<typeof doc>, object]),
        ...backup.favorites.map(({ id, ...d }) => [doc(favoritesCol, id), d] as [ReturnType<typeof doc>, object]),
      ]
      if (backup.goals) writes.push([goalsDoc, backup.goals])
      for (const [date, t] of Object.entries(backup.days ?? {})) writes.push([doc(daysCol, date), { water: t.water, gummies: t.gummies, date }])
      for (let i = 0; i < writes.length; i += 450) {
        const batch = writeBatch(db)
        writes.slice(i, i + 450).forEach(([ref, data]) => batch.set(ref, stripUndefined(data)))
        await batch.commit()
      }
    },
  }
}
