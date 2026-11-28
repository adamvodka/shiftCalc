import { describe, expect, it } from 'vitest'
import {
  hasPlanConflict,
  resolveDay,
  resolveRange,
  summarizeMonth,
} from './scheduleEngine'
import type { ScheduleState } from '../../types/schedule'

const state: ScheduleState = {
  version: 2,
  shiftDefinitions: [
    {
      id: 'day',
      name: 'Dzienna',
      startTime: '07:00',
      endTime: '19:00',
      color: '#6558e8',
      kind: 'day',
    },
    {
      id: 'night',
      name: 'Nocna',
      startTime: '19:00',
      endTime: '07:00',
      color: '#4775bb',
      kind: 'night',
    },
  ],
  rotations: [
    {
      id: 'dn-off-off',
      name: 'Dzień noc wolne wolne',
      steps: [
        { type: 'shift', shiftId: 'day' },
        { type: 'shift', shiftId: 'night' },
        { type: 'off' },
        { type: 'off' },
      ],
    },
  ],
  plans: [
    {
      id: 'plan-1',
      rotationId: 'dn-off-off',
      startDate: '2026-01-31',
      endDate: '2026-02-03',
    },
  ],
  overrides: [],
  compensatoryDays: [],
}

describe('schedule engine', () => {
  it('continues the rotation cycle across month boundaries and leaves off days blank', () => {
    const shifts = resolveRange(state, '2026-01-31', '2026-02-03')
    expect(shifts.map((shift) => [shift.date, shift.name])).toEqual([
      ['2026-01-31', 'Dzienna'],
      ['2026-02-01', 'Nocna'],
    ])
    expect(shifts[1].endsAt).toBe('2026-02-02T07:00:00')
    expect(summarizeMonth(shifts, '2026-01')).toEqual({ shiftCount: 1, hours: 12 })
    expect(summarizeMonth(shifts, '2026-02')).toEqual({ shiftCount: 1, hours: 12 })
  })

  it('lets a manual off override hide a generated workday', () => {
    const withOverride = { ...state, overrides: [{ date: '2026-01-31', shiftId: null }] }
    expect(resolveDay(withOverride, '2026-01-31')).toBeUndefined()
  })

  it('detects overlapping assigned rotation ranges', () => {
    expect(
      hasPlanConflict(state.plans, { startDate: '2026-02-03', endDate: '2026-03-01' }),
    ).toBe(true)
    expect(
      hasPlanConflict(state.plans, { startDate: '2026-02-04', endDate: '2026-03-01' }),
    ).toBe(false)
  })
})
