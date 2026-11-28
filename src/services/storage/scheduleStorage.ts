import type { ScheduleState } from '../../types/schedule'

const STORAGE_KEY = 'shiftcalc.schedule.v2'
const LEGACY_KEY = 'shiftcalc.schedule.v1'
const OLD_DEMO_OVERRIDES = new Set([
  '2026-11-02:shift-day',
  '2026-11-04:shift-night',
  '2026-11-07:shift-day',
  '2026-11-10:shift-night',
  '2026-11-13:shift-day',
  '2026-11-16:shift-night',
  '2026-11-19:shift-day',
  '2026-11-22:shift-night',
  '2026-11-25:shift-day',
  '2026-11-28:shift-night',
  '2026-12-01:shift-day',
  '2026-12-03:shift-night',
])

function removeSeededDemoOverrides(schedule: ScheduleState): ScheduleState {
  return {
    ...schedule,
    overrides: schedule.overrides.filter(
      (override) => !OLD_DEMO_OVERRIDES.has(`${override.date}:${override.shiftId}`),
    ),
  }
}

export function loadSchedule(fallback: ScheduleState): ScheduleState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as ScheduleState
      if (parsed.version === 2) {
        return removeSeededDemoOverrides({
          ...parsed,
          compensatoryDays: Array.isArray(parsed.compensatoryDays)
            ? parsed.compensatoryDays.filter((date) => typeof date === 'string')
            : [],
        })
      }
    }

    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const oldShifts = JSON.parse(legacy) as Array<{
        startsAt: string
        kind: 'day' | 'night'
      }>
      return removeSeededDemoOverrides({
        ...fallback,
        overrides: oldShifts.map((shift) => ({
          date: shift.startsAt.slice(0, 10),
          shiftId: shift.kind === 'day' ? 'shift-day' : 'shift-night',
        })),
      })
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
