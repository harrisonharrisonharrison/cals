import { useEffect, useState } from 'react'
import { useRepo } from '../data/DataProvider'
import { DEFAULT_GOALS, type Goals } from '../lib/schema'

export function useGoals() {
  const repo = useRepo()
  const [goals, setGoals] = useState<Goals>(DEFAULT_GOALS)

  useEffect(() => repo.subscribeGoals((g) => setGoals({ ...DEFAULT_GOALS, ...g })), [repo])

  return { goals, saveGoals: (g: Goals) => repo.saveGoals(g) }
}
