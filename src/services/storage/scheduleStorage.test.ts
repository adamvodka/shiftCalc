import { beforeEach, describe, expect, it } from 'vitest'
import { loadSchedule } from './scheduleStorage'
import { createDemoSchedule } from '../../features/schedule/demoSchedule'

beforeEach(() => localStorage.clear())

describe('schedule storage cleanup', () => {
  it('removes seeded demo shifts but keeps personal overrides and rotations', () => {
    const schedule = createDemoSchedule()
    schedule.plans.push({
      id: 'test-plan',
      rotationId: 'test-rotation',
      startDate: '2026-11-01',
      endDate: '2027-01-01',
    })
    schedule.overrides = [
      { date: '2026-11-02', shiftId: 'shift-day' },
      { date: '2026-11-04', shiftId: 'shift-night' },
      { date: '2026-11-05', shiftId: 'shift-day' },
    ]
    localStorage.setItem('shiftcalc.schedule.v2', JSON.stringify(schedule))

    const loaded = loadSchedule(createDemoSchedule())

    expect(loaded.plans).toHaveLength(1)
    expect(loaded.overrides).toEqual([{ date: '2026-11-05', shiftId: 'shift-day' }])
  })

  it('migrates an existing v1 schedule while dropping its seeded demo entries', () => {
    localStorage.setItem(
      'shiftcalc.schedule.v1',
      JSON.stringify([
        { startsAt: '2026-11-02T07:00:00', kind: 'day' },
        { startsAt: '2026-12-10T19:00:00', kind: 'night' },
      ]),
    )

    const loaded = loadSchedule(createDemoSchedule())

    expect(loaded.overrides).toEqual([{ date: '2026-12-10', shiftId: 'shift-night' }])
  })
})
