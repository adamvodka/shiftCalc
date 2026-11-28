import type { Shift } from '../../types/schedule'

/** A shift belongs to the month of its start date. */
export function getShiftMonth(shift: Shift): string {
  return shift.startsAt.slice(0, 7)
}

export function getShiftDurationHours(shift: Shift): number {
  const start = new Date(shift.startsAt).getTime()
  const end = new Date(shift.endsAt).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0
  return (end - start) / 3_600_000
}

export function summarizeMonth(shifts: Shift[], month: string) {
  const monthlyShifts = shifts.filter((shift) => getShiftMonth(shift) === month)
  return {
    shiftCount: monthlyShifts.length,
    hours: monthlyShifts.reduce(
      (total, shift) => total + getShiftDurationHours(shift),
      0,
    ),
  }
}
