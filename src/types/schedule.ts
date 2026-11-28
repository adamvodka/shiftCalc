export type ShiftKind = 'day' | 'night' | 'custom'

export interface ShiftDefinition {
  id: string
  name: string
  startTime: string
  endTime: string
  color: string
  kind: ShiftKind
}

export type RotationStep = { type: 'shift'; shiftId: string } | { type: 'off' }

export interface Rotation {
  id: string
  name: string
  steps: RotationStep[]
}

export interface RotationPlan {
  id: string
  rotationId: string
  startDate: string
  endDate: string
}

export interface ScheduleOverride {
  date: string
  shiftId: string | null
}

export interface ScheduleState {
  version: 2
  shiftDefinitions: ShiftDefinition[]
  rotations: Rotation[]
  plans: RotationPlan[]
  overrides: ScheduleOverride[]
  compensatoryDays: string[]
}

export interface ScheduledShift {
  date: string
  shiftId: string
  name: string
  kind: ShiftKind
  startTime: string
  endTime: string
  color: string
  startsAt: string
  endsAt: string
  source: 'rotation' | 'manual'
}

export interface Holiday {
  date: string
  name: string
}
