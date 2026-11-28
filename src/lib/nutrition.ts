import {
  DAILY_VALUES,
  EXTRA_FIELDS,
  MACRO_FIELDS,
  MEALS,
  type Entry,
  type FoodItem,
  type Meal,
  type MicroField,
  type NutrientField,
} from './schema'

export type Totals = Record<NutrientField, number> & { micros: Partial<Record<MicroField, number>> }

const NUTRIENTS: readonly NutrientField[] = [...MACRO_FIELDS, ...EXTRA_FIELDS]

const round1 = (n: number) => Math.round(n * 10) / 10

export function emptyTotals(): Totals {
  return { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, fiber_g: 0, sugar_g: 0, sodium_mg: 0, micros: {} }
}

/** Scale an item's nutrients by a portion multiplier. */
export function scaleItem<T extends FoodItem>(item: T, multiplier: number): T {
  if (multiplier === 1) return item
  const out: T = { ...item }
  for (const f of NUTRIENTS) {
    const v = item[f]
    if (typeof v === 'number') (out as Record<string, unknown>)[f] = f === 'calories' ? Math.round(v * multiplier) : round1(v * multiplier)
  }
  if (item.micros) {
    out.micros = Object.fromEntries(Object.entries(item.micros).map(([k, v]) => [k, round1((v ?? 0) * multiplier)]))
  }
  return out
}

export function sumItems(items: readonly FoodItem[]): Totals {
  const t = emptyTotals()
  for (const item of items) {
    for (const f of NUTRIENTS) t[f] += item[f] ?? 0
    if (item.micros) {
      for (const [k, v] of Object.entries(item.micros) as [MicroField, number][]) {
        t.micros[k] = (t.micros[k] ?? 0) + v
      }
    }
  }
  for (const f of NUTRIENTS) t[f] = f === 'calories' ? Math.round(t[f]) : round1(t[f])
  for (const k of Object.keys(t.micros) as MicroField[]) t.micros[k] = round1(t.micros[k]!)
  return t
}

export function groupByMeal(entries: readonly Entry[]): Record<Meal, Entry[]> {
  const groups = Object.fromEntries(MEALS.map((m) => [m, [] as Entry[]])) as Record<Meal, Entry[]>
  for (const e of [...entries].sort((a, b) => a.loggedAt - b.loggedAt)) groups[e.meal].push(e)
  return groups
}

/** Guess a meal from the time of day when Gemini doesn't specify one. */
export function mealForTime(d: Date = new Date()): Meal {
  const h = d.getHours()
  if (h >= 4 && h < 11) return 'breakfast'
  if (h >= 11 && h < 16) return 'lunch'
  if (h >= 16 && h < 22) return 'dinner'
  return 'snack'
}

/** Local-time YYYY-MM-DD. */
export function toDateKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function shiftDateKey(key: string, days: number): string {
  const d = fromDateKey(key)
  d.setDate(d.getDate() + days)
  return toDateKey(d)
}

export function formatDateKey(key: string, today = toDateKey()): string {
  if (key === today) return 'Today'
  if (key === shiftDateKey(today, -1)) return 'Yesterday'
  return fromDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Fraction of goal, clamped to [0, max]. */
export function progress(value: number, goal: number, max = 1): number {
  if (!goal) return 0
  return Math.min(max, Math.max(0, value / goal))
}

/** Strip entry-only fields and undo the portion multiplier → the base (×1) item. */
export function entryToItem(e: Entry): FoodItem {
  const { id: _id, date: _d, meal: _m, loggedAt: _l, multiplier, ...item } = e
  return multiplier && multiplier !== 1 ? scaleItem(item, 1 / multiplier) : item
}

/** Percent of the FDA Daily Value, rounded to a whole number. */
export function percentDV(field: MicroField, value: number): number {
  return Math.round((value / DAILY_VALUES[field]) * 100)
}
