import type {
  RotationPlan,
  ScheduleOverride,
  ScheduleState,
  ScheduledShift,
  ShiftDefinition,
} from '../../types/schedule'

function dayNumber(date: string): number {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day) / 86_400_000
}

function addDateDays(date: string, days: number): string {
  return new Date((dayNumber(date) + days) * 86_400_000).toISOString().slice(0, 10)
}

function shiftForDefinition(
  date: string,
  definition: ShiftDefinition,
  source: ScheduledShift['source'],
): ScheduledShift {
  const crossesMidnight = definition.endTime <= definition.startTime
  const endDate = crossesMidnight ? addDateDays(date, 1) : date
  return {
    date,
    shiftId: definition.id,
    name: definition.name,
    kind: definition.kind,
    startTime: definition.startTime,
    endTime: definition.endTime,
    color: definition.color,
    startsAt: `${date}T${definition.startTime}:00`,
    endsAt: `${endDate}T${definition.endTime}:00`,
    source,
  }
}

function planForDate(plans: RotationPlan[], date: string) {
  return plans.find((plan) => plan.startDate <= date && date <= plan.endDate)
}

function getRotationDefinition(state: ScheduleState, plan: RotationPlan, date: string) {
  const rotation = state.rotations.find((item) => item.id === plan.rotationId)
  if (!rotation || rotation.steps.length === 0) return undefined
  const offset = dayNumber(date) - dayNumber(plan.startDate)
  const step = rotation.steps[offset % rotation.steps.length]
  if (step.type === 'off') return undefined
  return state.shiftDefinitions.find((definition) => definition.id === step.shiftId)
}

export function resolveDay(
  state: ScheduleState,
  date: string,
): ScheduledShift | undefined {
  const override = state.overrides.find((item) => item.date === date)
  if (override) {
    if (override.shiftId === null) return undefined
    const definition = state.shiftDefinitions.find((item) => item.id === override.shiftId)
    return definition ? shiftForDefinition(date, definition, 'manual') : undefined
  }

  const plan = planForDate(state.plans, date)
  const definition = plan ? getRotationDefinition(state, plan, date) : undefined
  return definition ? shiftForDefinition(date, definition, 'rotation') : undefined
}

export function resolveRange(state: ScheduleState, startDate: string, endDate: string) {
  const result: ScheduledShift[] = []
  for (let date = startDate; date <= endDate; date = addDateDays(date, 1)) {
    const shift = resolveDay(state, date)
    if (shift) result.push(shift)
  }
  return result
}

export function hasPlanConflict(
  plans: RotationPlan[],
  candidate: Pick<RotationPlan, 'startDate' | 'endDate'>,
): boolean {
  return plans.some(
    (plan) => plan.startDate <= candidate.endDate && candidate.startDate <= plan.endDate,
  )
}

export function setOverride(
  overrides: ScheduleOverride[],
  date: string,
  shiftId: string | null,
): ScheduleOverride[] {
  return [...overrides.filter((item) => item.date !== date), { date, shiftId }].sort(
    (a, b) => a.date.localeCompare(b.date),
  )
}

export function getShiftDurationHours(
  shift: Pick<ScheduledShift, 'startTime' | 'endTime'>,
) {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  const start = toMinutes(shift.startTime)
  let end = toMinutes(shift.endTime)
  if (end <= start) end += 24 * 60
  return (end - start) / 60
}

export function summarizeMonth(shifts: ScheduledShift[], month: string) {
  const monthlyShifts = shifts.filter((shift) => shift.date.slice(0, 7) === month)
  return {
    shiftCount: monthlyShifts.length,
    hours: monthlyShifts.reduce(
      (total, shift) => total + getShiftDurationHours(shift),
      0,
    ),
  }
}
