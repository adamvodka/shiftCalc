import type { Shift } from '../../types/schedule'

const STORAGE_KEY = 'shiftcalc.schedule.v1'

export function loadSchedule(fallback: Shift[]): Shift[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? (JSON.parse(stored) as Shift[]) : fallback
  } catch {
    return fallback
  }
}

export function saveSchedule(shifts: Shift[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts))
}
