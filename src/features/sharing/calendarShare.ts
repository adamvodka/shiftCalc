import { getStatutoryPolishHolidays } from '../holidays/polishHolidays'
import { resolveRange } from '../schedule/scheduleEngine'
import type {
  Holiday,
  ScheduleState,
  ScheduledShift,
  ShiftKind,
} from '../../types/schedule'

interface SharedShift {
  date: string
  name: string
  kind: ShiftKind
  startTime: string
  endTime: string
  color: string
}

export interface SharedCalendarSnapshot {
  version: 1
  from: string
  to: string
  shifts: SharedShift[]
  holidays: Holiday[]
}

function encodeBase64Url(bytes: Uint8Array) {
  let binary = ''
  const chunkSize = 0x8000
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize))
  }
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

function decodeBase64Url(value: string) {
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

async function encodePayload(snapshot: SharedCalendarSnapshot) {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot))
  if ('CompressionStream' in window) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))
    const compressed = new Uint8Array(await new Response(stream).arrayBuffer())
    return `g.${encodeBase64Url(compressed)}`
  }
  return `j.${encodeBase64Url(bytes)}`
}

async function decodePayload(value: string): Promise<unknown> {
  const [encoding, content] = value.split('.', 2)
  if (!content || (encoding !== 'g' && encoding !== 'j')) {
    throw new Error('Niepoprawny format linku kalendarza.')
  }
  const bytes = decodeBase64Url(content)
  if (encoding === 'g') {
    if (!('DecompressionStream' in window)) {
      throw new Error(
        'Ta przeglądarka nie obsługuje tego linku. Otwórz go w aktualnej wersji Safari lub Chrome.',
      )
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return JSON.parse(await new Response(stream).text()) as unknown
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function isSharedSnapshot(value: unknown): value is SharedCalendarSnapshot {
  if (!isRecord(value) || value.version !== 1) return false
  const from = value.from
  const to = value.to
  if (!isDateKey(from) || !isDateKey(to) || from > to) return false
  if (!Array.isArray(value.shifts) || value.shifts.length > 5000) return false
  if (!Array.isArray(value.holidays)) return false
  return (
    value.shifts.every(
      (shift) =>
        isRecord(shift) &&
        isDateKey(shift.date) &&
        shift.date >= from &&
        shift.date <= to &&
        typeof shift.name === 'string' &&
        ['day', 'night', 'custom'].includes(String(shift.kind)) &&
        typeof shift.startTime === 'string' &&
        typeof shift.endTime === 'string' &&
        typeof shift.color === 'string' &&
        /^#[\da-f]{6}$/i.test(shift.color),
    ) &&
    value.holidays.every(
      (holiday) =>
        isRecord(holiday) && isDateKey(holiday.date) && typeof holiday.name === 'string',
    )
  )
}

export async function createCalendarShareUrl(
  schedule: ScheduleState,
  from: string,
  to: string,
) {
  if (!isDateKey(from) || !isDateKey(to) || from > to) {
    throw new Error('Wybierz poprawny zakres dat.')
  }
  const dayCount =
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1
  if (dayCount > 366) throw new Error('Link może obejmować maksymalnie jeden rok.')

  const shifts: SharedShift[] = resolveRange(schedule, from, to).map(
    (shift: ScheduledShift) => ({
      date: shift.date,
      name: shift.name,
      kind: shift.kind,
      startTime: shift.startTime,
      endTime: shift.endTime,
      color: shift.color,
    }),
  )
  const firstYear = Number(from.slice(0, 4))
  const lastYear = Number(to.slice(0, 4))
  const holidays = Array.from({ length: lastYear - firstYear + 1 }, (_, index) =>
    getStatutoryPolishHolidays(firstYear + index),
  )
    .flat()
    .filter((holiday) => holiday.date >= from && holiday.date <= to)

  const snapshot: SharedCalendarSnapshot = { version: 1, from, to, shifts, holidays }
  const payload = await encodePayload(snapshot)
  const url = new URL(window.location.href)
  url.hash = `share=${payload}`
  return url.toString()
}

export async function parseCalendarShareHash(hash: string) {
  const match = hash.match(/^#share=(.+)$/)
  if (!match) return null
  const parsed = await decodePayload(match[1])
  if (!isSharedSnapshot(parsed))
    throw new Error('Link nie zawiera poprawnego podglądu kalendarza.')
  return parsed
}

export function scheduleFromSharedSnapshot(
  snapshot: SharedCalendarSnapshot,
): ScheduleState {
  const definitionBySignature = new Map<string, string>()
  const shiftDefinitions: ScheduleState['shiftDefinitions'] = []
  const overrides: ScheduleState['overrides'] = []

  for (const shift of snapshot.shifts) {
    const signature = [
      shift.name,
      shift.kind,
      shift.startTime,
      shift.endTime,
      shift.color,
    ].join('|')
    let shiftId = definitionBySignature.get(signature)
    if (!shiftId) {
      shiftId = `shared-${shiftDefinitions.length}`
      definitionBySignature.set(signature, shiftId)
      shiftDefinitions.push({
        id: shiftId,
        name: shift.name,
        kind: shift.kind,
        startTime: shift.startTime,
        endTime: shift.endTime,
        color: shift.color,
      })
    }
    overrides.push({ date: shift.date, shiftId })
  }
  return {
    version: 2,
    shiftDefinitions,
    rotations: [],
    plans: [],
    overrides,
    compensatoryDays: [],
  }
}
