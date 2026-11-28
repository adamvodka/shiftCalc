import type {
  ScheduleState,
  ShiftDefinition,
  Rotation,
  RotationPlan,
} from '../../types/schedule'

const BACKUP_FORMAT = 'shiftcalc-backup'
const BACKUP_VERSION = 1

export interface ScheduleBackup {
  format: typeof BACKUP_FORMAT
  backupVersion: typeof BACKUP_VERSION
  createdAt: string
  schedule: ScheduleState
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isShift(value: unknown): value is ShiftDefinition {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.startTime === 'string' &&
    typeof value.endTime === 'string' &&
    typeof value.color === 'string' &&
    ['day', 'night', 'custom'].includes(String(value.kind))
  )
}

function isRotation(value: unknown): value is Rotation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.steps) &&
    value.steps.every(
      (step) =>
        isRecord(step) &&
        (step.type === 'off' ||
          (step.type === 'shift' && typeof step.shiftId === 'string')),
    )
  )
}

function isPlan(value: unknown): value is RotationPlan {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.rotationId === 'string' &&
    typeof value.startDate === 'string' &&
    typeof value.endDate === 'string'
  )
}

function isSchedule(value: unknown): value is ScheduleState {
  return (
    isRecord(value) &&
    value.version === 2 &&
    Array.isArray(value.shiftDefinitions) &&
    value.shiftDefinitions.every(isShift) &&
    Array.isArray(value.rotations) &&
    value.rotations.every(isRotation) &&
    Array.isArray(value.plans) &&
    value.plans.every(isPlan) &&
    Array.isArray(value.overrides) &&
    value.overrides.every(
      (item) =>
        isRecord(item) &&
        typeof item.date === 'string' &&
        (typeof item.shiftId === 'string' || item.shiftId === null),
    ) &&
    (value.compensatoryDays === undefined || isStringArray(value.compensatoryDays))
  )
}

export function serializeScheduleBackup(schedule: ScheduleState): string {
  const backup: ScheduleBackup = {
    format: BACKUP_FORMAT,
    backupVersion: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    schedule,
  }
  return JSON.stringify(backup, null, 2)
}

export function parseScheduleBackup(raw: string): ScheduleBackup {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Plik nie zawiera poprawnego formatu JSON.')
  }
  if (
    !isRecord(parsed) ||
    parsed.format !== BACKUP_FORMAT ||
    parsed.backupVersion !== BACKUP_VERSION ||
    typeof parsed.createdAt !== 'string' ||
    !isSchedule(parsed.schedule)
  ) {
    throw new Error('Ten plik nie jest obsługiwaną kopią zapasową ShiftCalc.')
  }
  return {
    format: BACKUP_FORMAT,
    backupVersion: BACKUP_VERSION,
    createdAt: parsed.createdAt,
    schedule: {
      ...parsed.schedule,
      compensatoryDays: parsed.schedule.compensatoryDays ?? [],
    },
  }
}

export function downloadScheduleBackup(schedule: ScheduleState) {
  const date = new Date().toISOString().slice(0, 10)
  const file = new Blob([serializeScheduleBackup(schedule)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `shiftcalc-kopia-${date}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
