import { toDateKey } from '../lib/nutrition'
import { useDay } from './useDay'

/** Today's calories vs goal, regardless of which day/tab the UI is showing. */
export function useTodayCalories() {
  const { totals, goals, ready } = useDay(toDateKey())
  return { calories: totals.calories, goal: goals.calories, ready }
}
