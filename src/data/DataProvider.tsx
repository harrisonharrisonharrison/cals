import { onAuthStateChanged, signOut as fbSignOut, type User } from 'firebase/auth'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { auth, db, firebaseEnabled } from './firebase'
import { createFirestoreRepo } from './firestoreRepo'
import { localRepo } from './localRepo'
import type { Repo } from './repo'

interface DataContextValue {
  /** null while signed out (cloud mode only). */
  repo: Repo | null
  user: User | null
  /** True until the initial auth state is known. */
  loading: boolean
  mode: 'cloud' | 'local'
  signOut(): Promise<void>
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(firebaseEnabled)

  useEffect(() => {
    // Ask the browser not to evict IndexedDB/localStorage under pressure.
    void navigator.storage?.persist?.()
    if (!auth) return
    return onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
  }, [])

  const value = useMemo<DataContextValue>(() => {
    if (!firebaseEnabled) {
      return { repo: localRepo, user: null, loading: false, mode: 'local', signOut: async () => {} }
    }
    return {
      repo: user && db ? createFirestoreRepo(db, user.uid) : null,
      user,
      loading,
      mode: 'cloud',
      signOut: () => (auth ? fbSignOut(auth) : Promise.resolve()),
    }
  }, [user, loading])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside <DataProvider>')
  return ctx
}

/** For screens rendered behind the auth gate, where a repo always exists. */
export function useRepo(): Repo {
  const { repo } = useData()
  if (!repo) throw new Error('useRepo called while signed out')
  return repo
}
