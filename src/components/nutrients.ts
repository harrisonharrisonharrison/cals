import type { Goals, NutrientField } from '../lib/schema'

/** Presentation info for each tracked nutrient. Colors reference tokens.css. */
export const NUTRIENT_UI: Record<NutrientField, { label: string; short: string; unit: string; color: string; limit?: boolean }> = {
  calories: { label: 'Calories', short: 'kcal', unit: 'kcal', color: 'var(--calories)' },
  protein_g: { label: 'Protein', short: 'P', unit: 'g', color: 'var(--protein)' },
  carbs_g: { label: 'Carbs', short: 'C', unit: 'g', color: 'var(--carbs)' },
  fat_g: { label: 'Fat', short: 'F', unit: 'g', color: 'var(--fat)' },
  fiber_g: { label: 'Fiber', short: 'Fib', unit: 'g', color: 'var(--fiber)' },
  sugar_g: { label: 'Sugar', short: 'Sug', unit: 'g', color: 'var(--sugar)', limit: true },
  sodium_mg: { label: 'Sodium', short: 'Na', unit: 'mg', color: 'var(--sodium)', limit: true },
}

export const MACROS = ['protein_g', 'carbs_g', 'fat_g'] as const satisfies readonly (keyof Goals)[]
export const EXTRAS = ['fiber_g', 'sugar_g', 'sodium_mg'] as const satisfies readonly (keyof Goals)[]

export const MEAL_LABEL = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' } as const
