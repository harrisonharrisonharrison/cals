import { z } from 'zod'

/**
 * The single source of truth for the food JSON Gemini produces.
 * The Gemini Gem instructions (geminiPrompt.ts) are generated from these
 * definitions, so the app and the prompt never drift apart.
 */

export const SCHEMA_VERSION = 2

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const
export type Meal = (typeof MEALS)[number]

export const CONFIDENCE = ['low', 'medium', 'high'] as const
export type Confidence = (typeof CONFIDENCE)[number]

/** Core nutrients tracked on every entry. */
export const MACRO_FIELDS = ['calories', 'protein_g', 'carbs_g', 'fat_g'] as const
/** Requested but optional. */
export const EXTRA_FIELDS = ['fiber_g', 'sugar_g', 'sodium_mg'] as const

/** Optional micronutrients — Gemini includes only what it can estimate. */
export const MICRO_FIELDS = [
  'potassium_mg',
  'calcium_mg',
  'iron_mg',
  'magnesium_mg',
  'vitamin_a_mcg',
  'vitamin_c_mg',
  'vitamin_d_mcg',
  'vitamin_b12_mcg',
  'saturated_fat_g',
  'cholesterol_mg',
] as const

export type MacroField = (typeof MACRO_FIELDS)[number]
export type ExtraField = (typeof EXTRA_FIELDS)[number]
export type MicroField = (typeof MICRO_FIELDS)[number]
export type NutrientField = MacroField | ExtraField

/** Accepts 45, "45", "45g", "~45 g", "1,400mg". Rejects negatives/NaN. */
const num = z.preprocess((v) => {
  if (typeof v === 'string') {
    const m = v.replace(/,/g, '').match(/-?\d+(\.\d+)?/)
    return m ? Number(m[0]) : v
  }
  return v
}, z.number().nonnegative().finite())

const optNum = num.optional().catch(undefined)

const microsShape = Object.fromEntries(MICRO_FIELDS.map((f) => [f, optNum])) as Record<
  MicroField,
  typeof optNum
>

/** "Medium", " high " → "medium" / "high"; anything else is dropped. */
const confidence = z
  .preprocess((v) => (typeof v === 'string' ? v.trim().toLowerCase() : v), z.enum(CONFIDENCE))
  .optional()
  .catch(undefined)

/**
 * Accept the nested form Gemini sometimes produces —
 * "confidence": { "portion": "low", "nutrition": "high" } — as the flat fields.
 */
function normalizeConfidence(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw
  const o = { ...(raw as Record<string, unknown>) }
  if (o.confidence && typeof o.confidence === 'object') {
    const c = o.confidence as Record<string, unknown>
    o.portion_confidence ??= c.portion ?? c.portion_confidence
    o.nutrition_confidence ??= c.nutrition ?? c.nutrition_confidence
    delete o.confidence
  }
  return o
}

export const FoodItemSchema = z.preprocess(normalizeConfidence, z.object({
  name: z.string().trim().min(1),
  serving: z.string().trim().optional().catch(undefined),
  calories: num,
  protein_g: num,
  carbs_g: num,
  fat_g: num,
  fiber_g: optNum,
  sugar_g: optNum,
  sodium_mg: optNum,
  micros: z
    .object(microsShape)
    .partial()
    .optional()
    .catch(undefined)
    .transform((m) => {
      if (!m) return undefined
      const clean = Object.fromEntries(Object.entries(m).filter(([, v]) => v !== undefined))
      return Object.keys(clean).length ? (clean as Partial<Record<MicroField, number>>) : undefined
    })
    .optional(),
  /** How sure Gemini is about the amount (size/weight) eaten. */
  portion_confidence: confidence,
  /** How sure Gemini is about the nutrient values for that amount. */
  nutrition_confidence: confidence,
  /** Schema v1's single rating. Still read for old entries and older Gem setups. */
  confidence: confidence,
}))

export const MealPayloadSchema = z.object({
  version: z.number().optional(),
  meal: z.enum(MEALS).optional().catch(undefined),
  items: z.array(FoodItemSchema).min(1),
})

export type FoodItem = z.infer<typeof FoodItemSchema>
export type MealPayload = z.infer<typeof MealPayloadSchema>

/** A logged entry as stored (per user) in Firestore. */
export interface Entry extends FoodItem {
  id: string
  date: string // YYYY-MM-DD, local time
  meal: Meal
  loggedAt: number // epoch ms
  /** Portion multiplier already applied to the nutrient values. */
  multiplier: number
}

export interface Favorite extends FoodItem {
  id: string
  savedAt: number
}

export interface Goals {
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  /** Upper limits rather than targets. */
  sugar_g: number
  sodium_mg: number
}

export const DEFAULT_GOALS: Goals = {
  calories: 2200,
  protein_g: 150,
  carbs_g: 230,
  fat_g: 75,
  fiber_g: 30,
  sugar_g: 50,
  sodium_mg: 2300,
}

/** Human labels + units, used by UI and the prompt. */
export const NUTRIENT_META: Record<NutrientField | MicroField, { label: string; unit: string }> = {
  calories: { label: 'Calories', unit: 'kcal' },
  protein_g: { label: 'Protein', unit: 'g' },
  carbs_g: { label: 'Carbs', unit: 'g' },
  fat_g: { label: 'Fat', unit: 'g' },
  fiber_g: { label: 'Fiber', unit: 'g' },
  sugar_g: { label: 'Sugar', unit: 'g' },
  sodium_mg: { label: 'Sodium', unit: 'mg' },
  potassium_mg: { label: 'Potassium', unit: 'mg' },
  calcium_mg: { label: 'Calcium', unit: 'mg' },
  iron_mg: { label: 'Iron', unit: 'mg' },
  magnesium_mg: { label: 'Magnesium', unit: 'mg' },
  vitamin_a_mcg: { label: 'Vitamin A', unit: 'mcg' },
  vitamin_c_mg: { label: 'Vitamin C', unit: 'mg' },
  vitamin_d_mcg: { label: 'Vitamin D', unit: 'mcg' },
  vitamin_b12_mcg: { label: 'Vitamin B12', unit: 'mcg' },
  saturated_fat_g: { label: 'Saturated fat', unit: 'g' },
  cholesterol_mg: { label: 'Cholesterol', unit: 'mg' },
}

/** FDA label Daily Values (adults, 2020 rule) for %DV. */
export const DAILY_VALUES: Record<MicroField, number> = {
  potassium_mg: 4700,
  calcium_mg: 1300,
  iron_mg: 18,
  magnesium_mg: 420,
  vitamin_a_mcg: 900,
  vitamin_c_mg: 90,
  vitamin_d_mcg: 20,
  vitamin_b12_mcg: 2.4,
  saturated_fat_g: 20,
  cholesterol_mg: 300,
}

/** Micros where the DV is a ceiling rather than a target. */
export const LIMIT_MICROS: ReadonlySet<MicroField> = new Set(['saturated_fat_g', 'cholesterol_mg'])
