import { describe, expect, it } from 'vitest'
import { getStatutoryPolishHolidays } from '../holidays/polishHolidays'
import { calculateMonthlyNorm, createMonthlyReport } from './monthlyReport'
import type { ScheduledShift } from '../../types/schedule'

describe('monthly report', () => {
  it('uses the full monthly norm and counts Wigilia as a statutory holiday', () => {
    const holidays = getStatutoryPolishHolidays(2026)
    expect(holidays.some((holiday) => holiday.date === '2026-12-24')).toBe(true)
    expect(calculateMonthlyNorm(2026, 11, holidays)).toBe(160)
    expect(calculateMonthlyNorm(2026, 10, holidays)).toBe(160)
  })

  it('credits a whole night shift to its start date, including a holiday', () => {
    const shifts: ScheduledShift[] = [
      {
        date: '2026-12-24',
        shiftId: 'night',
        name: 'Nocna',
        kind: 'night',
        startTime: '19:00',
        endTime: '07:00',
        color: '#5384c8',
        startsAt: '2026-12-24T19:00:00',
        endsAt: '2026-12-25T07:00:00',
        source: 'rotation',
      },
    ]
    const report = createMonthlyReport(2026, 11, shifts, getStatutoryPolishHolidays(2026))
    expect(report.holidayShiftCount).toBe(1)
    expect(report.holidayHours).toBe(12)
    expect(report.plannedHours).toBe(12)
    expect(report.normHours).toBe(160)
  })
})
