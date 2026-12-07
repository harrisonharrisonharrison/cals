import { describe, expect, it } from 'vitest'
import { sumItems } from './nutrition'
import { FIBER_GUMMY, GUMMY_SLOTS, gummyItems, tapSlot } from './trackers'

describe('fiber gummies', () => {
  it('one tap is one gummy: a third of the 3-gummy serving', () => {
    expect(FIBER_GUMMY.calories).toBeCloseTo(10)
    expect(FIBER_GUMMY.fiber_g).toBeCloseTo(5 / 3)
    expect(FIBER_GUMMY.micros?.vitamin_c_mg).toBeCloseTo(30)
  })

  it('three gummies add up to the label serving', () => {
    const t = sumItems(gummyItems(3))
    expect(t.calories).toBe(30)
    expect(t.carbs_g).toBe(10)
    expect(t.fiber_g).toBe(5)
    expect(t.sugar_g).toBe(3)
    expect(t.sodium_mg).toBe(20)
    expect(t.micros).toMatchObject({ vitamin_c_mg: 90, vitamin_d_mcg: 5, vitamin_b12_mcg: 2.4 })
  })

  it('adds nothing when none are eaten', () => {
    expect(gummyItems(0)).toEqual([])
  })
})

describe('tapSlot', () => {
  it('fills the next slot when an empty icon is tapped', () => {
    expect(tapSlot(2, 5, GUMMY_SLOTS)).toBe(3)
  })
  it('removes one when a lit icon is tapped', () => {
    expect(tapSlot(3, 0, GUMMY_SLOTS)).toBe(2)
  })
  it('stays within bounds', () => {
    expect(tapSlot(GUMMY_SLOTS, GUMMY_SLOTS, GUMMY_SLOTS)).toBe(GUMMY_SLOTS)
  })
})
