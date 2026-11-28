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

export function createDemoSchedule(): ScheduleState {
  return {
    version: 2,
    shiftDefinitions: defaultShiftDefinitions,
    rotations: [],
    plans: [],
    overrides: [],
    compensatoryDays: [],
  }
}
