import { getShiftDurationHours } from '../schedule/scheduleEngine'
import { getMonthDateRange, isSunday } from '../holidays/polishHolidays'
import type { Holiday, ScheduledShift } from '../../types/schedule'

function weekdayNumber(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay()
}

function isWeekend(date: string) {
  const weekday = weekdayNumber(date)
  return weekday === 0 || weekday === 6
}

/** Full-time norm for one full calendar month, using the monthly settlement period. */
export function calculateMonthlyNorm(year: number, month: number, holidays: Holiday[]) {
  const { start, end } = getMonthDateRange(year, month)
  const dayCount = Number(end.slice(-2))
  const fullWeeks = Math.floor(dayCount / 7)
  const remainingDays = dayCount % 7
  let hours = fullWeeks * 40

  for (let offset = 0; offset < remainingDays; offset += 1) {
    const day = `${year}-${String(month + 1).padStart(2, '0')}-${String(fullWeeks * 7 + offset + 1).padStart(2, '0')}`
    const weekday = weekdayNumber(day)
    if (weekday >= 1 && weekday <= 5) hours += 8
  }

  const holidayReductions = new Set(
    holidays
      .filter(
        (holiday) =>
          holiday.date >= start && holiday.date <= end && !isSunday(holiday.date),
      )
      .map((holiday) => holiday.date),
  ).size
  return hours - holidayReductions * 8
}

export interface MonthlyReport {
  year: number
  month: number
  normHours: number
  plannedHours: number
  plannedDifference: number
  shiftCount: number
  holidayShiftCount: number
  holidayHours: number
  weekendShiftCount: number
  weekendHours: number
  shiftBreakdown: Array<{ shiftId: string; name: string; count: number; hours: number }>
}

export function createMonthlyReport(
  year: number,
  month: number,
  shifts: ScheduledShift[],
  holidays: Holiday[],
): MonthlyReport {
  const { start, end } = getMonthDateRange(year, month)
  const monthlyShifts = shifts.filter((shift) => shift.date >= start && shift.date <= end)
  const holidayDates = new Set(holidays.map((holiday) => holiday.date))
  const holidayShifts = monthlyShifts.filter((shift) => holidayDates.has(shift.date))
  const weekendShifts = monthlyShifts.filter((shift) => isWeekend(shift.date))
  const byShift = new Map<string, MonthlyReport['shiftBreakdown'][number]>()

  for (const shift of monthlyShifts) {
    const hours = getShiftDurationHours(shift)
    const current = byShift.get(shift.shiftId) ?? {
      shiftId: shift.shiftId,
      name: shift.name,
      count: 0,
      hours: 0,
    }
    current.count += 1
    current.hours += hours
    byShift.set(shift.shiftId, current)
  }

  const plannedHours = monthlyShifts.reduce(
    (total, shift) => total + getShiftDurationHours(shift),
    0,
  )
  const normHours = calculateMonthlyNorm(year, month, holidays)
  return {
    year,
    month,
    normHours,
    plannedHours,
    plannedDifference: plannedHours - normHours,
    shiftCount: monthlyShifts.length,
    holidayShiftCount: holidayShifts.length,
    holidayHours: holidayShifts.reduce(
      (total, shift) => total + getShiftDurationHours(shift),
      0,
    ),
    weekendShiftCount: weekendShifts.length,
    weekendHours: weekendShifts.reduce(
      (total, shift) => total + getShiftDurationHours(shift),
      0,
    ),
    shiftBreakdown: [...byShift.values()].sort((a, b) =>
      a.name.localeCompare(b.name, 'pl'),
    ),
  }
}
