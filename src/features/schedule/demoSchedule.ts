import type { Shift } from '../../types/schedule'

const demoDates = [
  ['2026-11-02', 'day'],
  ['2026-11-04', 'night'],
  ['2026-11-07', 'day'],
  ['2026-11-10', 'night'],
  ['2026-11-13', 'day'],
  ['2026-11-16', 'night'],
  ['2026-11-19', 'day'],
  ['2026-11-22', 'night'],
  ['2026-11-25', 'day'],
  ['2026-11-28', 'night'],
  ['2026-12-01', 'day'],
  ['2026-12-03', 'night'],
] as const

export const demoShifts: Shift[] = demoDates.map(([date, kind], index) => {
  const isDay = kind === 'day'
  const start = `${date}T${isDay ? '07:00' : '19:00'}:00`
  const [year, month, day] = date.split('-').map(Number)
  const nextDay = new Date(Date.UTC(year, month - 1, day + 1))
  const endDate = isDay ? date : nextDay.toISOString().slice(0, 10)
  const end = `${endDate}T${isDay ? '19:00' : '23:00'}:00`
  return { id: `demo-${index}`, startsAt: start, endsAt: end, kind }
})
