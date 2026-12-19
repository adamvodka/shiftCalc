import { beforeEach, describe, expect, it } from 'vitest'
import { getLocalPolishHolidays, getStatutoryPolishHolidays } from './polishHolidays'

beforeEach(() => localStorage.clear())

describe('getLocalPolishHolidays', () => {
  it('uses the saved holiday list when available', () => {
    const saved = [{ date: '2027-01-01', name: 'Lokalne święto' }]
    localStorage.setItem(
      'shiftcalc.polish-holidays.v1.2027',
      JSON.stringify({ fetchedAt: '2026-12-01T00:00:00.000Z', holidays: saved }),
    )

    expect(getLocalPolishHolidays(2027)).toEqual(saved)
  })

  it('falls back to statutory holidays when the cache is missing or invalid', () => {
    localStorage.setItem(
      'shiftcalc.polish-holidays.v1.2027',
      JSON.stringify({ holidays: [{ date: '2026-01-01', name: 'Wrong year' }] }),
    )

    expect(getLocalPolishHolidays(2027)).toEqual(getStatutoryPolishHolidays(2027))
  })
})
