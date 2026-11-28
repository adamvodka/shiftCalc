import { describe, expect, it } from 'vitest'
import { getShiftMonth, summarizeMonth } from './shiftCalculations'
import type { Shift } from '../../types/schedule'

describe('shift month ownership', () => {
  it('counts an overnight shift in the month it starts', () => {
    const shift: Shift = {
      id: 'night-jan',
      startsAt: '2026-01-31T19:00:00',
      endsAt: '2026-02-01T07:00:00',
      kind: 'night',
    }

    expect(getShiftMonth(shift)).toBe('2026-01')
    expect(summarizeMonth([shift], '2026-01')).toEqual({ shiftCount: 1, hours: 12 })
    expect(summarizeMonth([shift], '2026-02')).toEqual({ shiftCount: 0, hours: 0 })
  })
})
