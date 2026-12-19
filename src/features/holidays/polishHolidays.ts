import type { Holiday } from '../../types/schedule'

const CACHE_PREFIX = 'shiftcalc.polish-holidays.v1.'

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function shiftDate(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number)
  return dateKey(new Date(Date.UTC(year, month - 1, day + days)))
}

function easterSunday(year: number): string {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return dateKey(new Date(Date.UTC(year, month - 1, day)))
}

export function getStatutoryPolishHolidays(year: number): Holiday[] {
  const easter = easterSunday(year)
  return [
    ['01-01', 'Nowy Rok'],
    ['01-06', 'Święto Trzech Króli'],
    [easter.slice(5), 'Wielkanoc'],
    [shiftDate(easter, 1).slice(5), 'Poniedziałek Wielkanocny'],
    ['05-01', 'Święto Pracy'],
    ['05-03', 'Święto Narodowe Trzeciego Maja'],
    [shiftDate(easter, 49).slice(5), 'Zielone Świątki'],
    [shiftDate(easter, 60).slice(5), 'Boże Ciało'],
    ['08-15', 'Wniebowzięcie Najświętszej Maryi Panny'],
    ['11-01', 'Wszystkich Świętych'],
    ['11-11', 'Narodowe Święto Niepodległości'],
    ['12-24', 'Wigilia Bożego Narodzenia'],
    ['12-25', 'Pierwszy dzień Bożego Narodzenia'],
    ['12-26', 'Drugi dzień Bożego Narodzenia'],
  ].map(([monthDay, name]) => ({ date: `${year}-${monthDay}`, name }))
}

interface NagerHoliday {
  date: string
  name: string
  nationalHoliday?: boolean
  holidayTypes?: string[]
}

interface CachedHolidays {
  fetchedAt: string
  holidays: Holiday[]
}

const refreshRequests = new Map<number, Promise<Holiday[]>>()

export function readCachedPolishHolidays(year: number): Holiday[] | undefined {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${year}`)
    if (!raw) return undefined
    const cached = JSON.parse(raw) as CachedHolidays
    if (!Array.isArray(cached.holidays) || cached.holidays.length === 0) return undefined
    const holidays = cached.holidays.filter(
      (holiday) =>
        typeof holiday?.date === 'string' &&
        holiday.date.startsWith(`${year}-`) &&
        typeof holiday.name === 'string',
    )
    return holidays.length > 0 ? holidays : undefined
  } catch {
    return undefined
  }
}

export function getLocalPolishHolidays(year: number): Holiday[] {
  return readCachedPolishHolidays(year) ?? getStatutoryPolishHolidays(year)
}

function mergeHolidays(year: number, apiHolidays: NagerHoliday[]): Holiday[] {
  const merged = new Map(
    getStatutoryPolishHolidays(year).map((holiday) => [holiday.date, holiday]),
  )
  for (const holiday of apiHolidays) {
    if (holiday.nationalHoliday === false || !holiday.holidayTypes?.includes('Public'))
      continue
    merged.set(
      holiday.date,
      merged.get(holiday.date) ?? { date: holiday.date, name: holiday.name },
    )
  }
  return [...merged.values()].sort((a, b) => a.date.localeCompare(b.date))
}

/** Refresh the local holiday cache when online; statutory dates remain available offline. */
export async function loadPolishHolidays(year: number): Promise<Holiday[]> {
  const cached = readCachedPolishHolidays(year)
  try {
    return await refreshPolishHolidays(year)
  } catch {
    return cached ?? getStatutoryPolishHolidays(year)
  }
}

export async function refreshPolishHolidays(year: number): Promise<Holiday[]> {
  const existingRequest = refreshRequests.get(year)
  if (existingRequest) return existingRequest

  const request = fetchPolishHolidays(year).finally(() => {
    refreshRequests.delete(year)
  })
  refreshRequests.set(year, request)
  return request
}

async function fetchPolishHolidays(year: number): Promise<Holiday[]> {
  if (!navigator.onLine) throw new Error('Brak połączenia z internetem.')
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetch(`https://nagerholidays.com/api/v4/Holidays/PL/${year}`, {
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`Holiday API returned ${response.status}`)
    const payload: unknown = await response.json()
    if (!Array.isArray(payload)) throw new Error('Niepoprawna odpowiedź API świąt.')
    if (payload.length === 0) throw new Error('Odpowiedź API nie zawierała świąt.')
    const merged = mergeHolidays(year, payload as NagerHoliday[])
    if (merged.length === 0) throw new Error('Odpowiedź API nie zawierała świąt.')
    try {
      localStorage.setItem(
        `${CACHE_PREFIX}${year}`,
        JSON.stringify({ fetchedAt: new Date().toISOString(), holidays: merged }),
      )
    } catch {
      // The bundled statutory list still works when local storage is unavailable.
    }
    return merged
  } finally {
    window.clearTimeout(timeout)
  }
}

export function isSunday(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 0
}

export function getMonthDateRange(year: number, month: number) {
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return {
    start,
    end: `${year}-${String(month + 1).padStart(2, '0')}-${String(dayCount).padStart(2, '0')}`,
  }
}
