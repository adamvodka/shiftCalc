import type { ScheduleState } from '../../types/schedule'

const STORAGE_KEY = 'shiftcalc.schedule.v2'
const LEGACY_KEY = 'shiftcalc.schedule.v1'

export function loadSchedule(fallback: ScheduleState): ScheduleState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as ScheduleState
      if (parsed.version === 2) return parsed
    }

    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const oldShifts = JSON.parse(legacy) as Array<{
        startsAt: string
        kind: 'day' | 'night'
      }>
      return {
        ...fallback,
        overrides: oldShifts.map((shift) => ({
          date: shift.startsAt.slice(0, 10),
          shiftId: shift.kind === 'day' ? 'shift-day' : 'shift-night',
        })),
      }
    }
    return fallback
  } catch {
    return fallback
  }
}

export function saveSchedule(schedule: ScheduleState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(schedule))
  } catch {
    // Keep the application usable when browser storage is unavailable or full.
  }
}
