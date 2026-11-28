import { describe, expect, it } from 'vitest'
import { hurtState } from './hurt'

describe('hurtState', () => {
  it.each([
    [0, 'hungry', 4],
    [0.19, 'hungry', 4],
    [0.2, 'hungry', 3],
    [0.45, 'hungry', 2],
    [0.7, 'hungry', 1],
    [0.9, 'fueled', 0],
    [1.09, 'fueled', 0],
    [1.1, 'stuffed', 1],
    [1.25, 'stuffed', 2],
    [1.5, 'stuffed', 3],
    [1.75, 'stuffed', 4],
    [5, 'stuffed', 4],
  ] as const)('%s → %s level %s', (pct, kind, level) => {
    expect(hurtState(pct)).toMatchObject({ kind, level })
  })

  it('treats NaN/negative as starving', () => {
    expect(hurtState(NaN).level).toBe(4)
    expect(hurtState(-1).kind).toBe('hungry')
  })
})
