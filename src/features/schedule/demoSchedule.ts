import type { ScheduleState, ShiftDefinition } from '../../types/schedule'

export const defaultShiftDefinitions: ShiftDefinition[] = [
  {
    id: 'shift-day',
    name: 'Dzienna',
    startTime: '07:00',
    endTime: '19:00',
    color: '#6659e9',
    kind: 'day',
  },
  {
    id: 'shift-night',
    name: 'Nocna',
    startTime: '19:00',
    endTime: '07:00',
    color: '#5384c8',
    kind: 'night',
  },
]

const sampleDays = [
  ['2026-11-02', 'shift-day'],
  ['2026-11-04', 'shift-night'],
  ['2026-11-07', 'shift-day'],
  ['2026-11-10', 'shift-night'],
  ['2026-11-13', 'shift-day'],
  ['2026-11-16', 'shift-night'],
  ['2026-11-19', 'shift-day'],
  ['2026-11-22', 'shift-night'],
  ['2026-11-25', 'shift-day'],
  ['2026-11-28', 'shift-night'],
  ['2026-12-01', 'shift-day'],
  ['2026-12-03', 'shift-night'],
] as const

export function createDemoSchedule(): ScheduleState {
  return {
    version: 2,
    shiftDefinitions: defaultShiftDefinitions,
    rotations: [],
    plans: [],
    overrides: sampleDays.map(([date, shiftId]) => ({ date, shiftId })),
  }
}
