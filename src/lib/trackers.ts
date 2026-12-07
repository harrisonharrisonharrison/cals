import { scaleItem } from './nutrition'
import type { FoodItem } from './schema'

/** Per-day tap trackers shown under the micronutrients card. */
export interface DayTrackers {
  /** Water bottles drunk. */
  water: number
  /** Single fiber gummies eaten (not servings). */
  gummies: number
}

export const EMPTY_TRACKERS: DayTrackers = { water: 0, gummies: 0 }

/** How many tappable icons each row shows. */
export const WATER_SLOTS = 8
export const GUMMY_SLOTS = 6

/** The label's serving size. Each tap is ONE gummy, i.e. 1/3 of a serving. */
export const GUMMIES_PER_SERVING = 3

/** Fiber gummy Supplement Facts, per labeled serving (3 gummies). */
const LABEL_SERVING = {
  calories: 30,
  carbs_g: 10,
  fiber_g: 5,
  sugar_g: 3,
  sodium_mg: 20,
  vitamin_c_mg: 90,
  vitamin_d_mcg: 5,
  vitamin_b12_mcg: 2.4,
}

const per = (v: number) => v / GUMMIES_PER_SERVING

/** One gummy's nutrients. Exact fractions; totals are rounded when summed. */
export const FIBER_GUMMY: FoodItem = {
  name: 'Fiber gummy',
  serving: '1 gummy',
  calories: per(LABEL_SERVING.calories),
  protein_g: 0,
  carbs_g: per(LABEL_SERVING.carbs_g),
  fat_g: 0,
  fiber_g: per(LABEL_SERVING.fiber_g),
  sugar_g: per(LABEL_SERVING.sugar_g),
  sodium_mg: per(LABEL_SERVING.sodium_mg),
  micros: {
    vitamin_c_mg: per(LABEL_SERVING.vitamin_c_mg),
    vitamin_d_mcg: per(LABEL_SERVING.vitamin_d_mcg),
    vitamin_b12_mcg: per(LABEL_SERVING.vitamin_b12_mcg),
  },
}

/** The day's gummies as a food item to add into totals, or nothing if none. */
export function gummyItems(count: number): FoodItem[] {
  return count > 0 ? [scaleItem(FIBER_GUMMY, count)] : []
}

/**
 * Icons fill one at a time: tapping an empty icon adds one, tapping a lit icon
 * removes one. Clamped to [0, slots].
 */
export function tapSlot(count: number, index: number, slots: number): number {
  return index < count ? Math.max(0, count - 1) : Math.min(slots, count + 1)
}
