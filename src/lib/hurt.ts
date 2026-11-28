/**
 * Maps % of calorie goal → how battered the HUD face looks.
 * Works like a health bar: hungry = hurt, near goal = healthy, way over = hurt again.
 */
export type HurtKind = 'hungry' | 'fueled' | 'stuffed'

export interface HurtState {
  /** 0 = healthy … 4 = worst. */
  level: 0 | 1 | 2 | 3 | 4
  kind: HurtKind
  label: string
}

const TABLE: { below: number; state: HurtState }[] = [
  { below: 0.2, state: { level: 4, kind: 'hungry', label: 'STARVING' } },
  { below: 0.45, state: { level: 3, kind: 'hungry', label: 'RUNNING ON EMPTY' } },
  { below: 0.7, state: { level: 2, kind: 'hungry', label: 'HUNGRY' } },
  { below: 0.9, state: { level: 1, kind: 'hungry', label: 'PECKISH' } },
  { below: 1.1, state: { level: 0, kind: 'fueled', label: 'FULLY FUELED' } },
  { below: 1.25, state: { level: 1, kind: 'stuffed', label: 'OVERFED' } },
  { below: 1.5, state: { level: 2, kind: 'stuffed', label: 'STUFFED' } },
  { below: 1.75, state: { level: 3, kind: 'stuffed', label: 'FOOD COMA' } },
]

const KO: HurtState = { level: 4, kind: 'stuffed', label: 'FOOD COMA' }

/** @param pct calories eaten / calorie goal (1 = exactly on goal). */
export function hurtState(pct: number): HurtState {
  const p = Number.isFinite(pct) ? Math.max(0, pct) : 0
  return TABLE.find((t) => p < t.below)?.state ?? KO
}
