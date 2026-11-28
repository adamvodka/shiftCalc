import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { Calendar } from './Calendar'
import { Icon } from '../ui/Icon'
import {
  scheduleFromSharedSnapshot,
  type SharedCalendarSnapshot,
} from '../../features/sharing/calendarShare'

interface Props {
  snapshot: SharedCalendarSnapshot
}

function monthStart(date: string) {
  const [year, month] = date.split('-').map(Number)
  return new Date(year, month - 1, 1)
}

function formatRange(from: string, to: string) {
  const format = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  return `${format(from)} – ${format(to)}`
}

export function SharedCalendarPage({ snapshot }: Props) {
  const minMonth = monthStart(snapshot.from)
  const maxMonth = monthStart(snapshot.to)
  const minMonthIndex = minMonth.getFullYear() * 12 + minMonth.getMonth()
  const maxMonthIndex = maxMonth.getFullYear() * 12 + maxMonth.getMonth()
  const [month, setMonth] = useState(minMonth)
  const schedule = scheduleFromSharedSnapshot(snapshot)

  function changeMonth(nextMonth: Date) {
    const nextIndex = nextMonth.getFullYear() * 12 + nextMonth.getMonth()
    const boundedIndex = Math.max(minMonthIndex, Math.min(maxMonthIndex, nextIndex))
    setMonth(new Date(Math.floor(boundedIndex / 12), boundedIndex % 12, 1))
  }

  return (
    <main className="shared-calendar-shell">
      <header className="shared-calendar-header">
        <div className="shared-calendar-brand">
          <span>
            <Icon icon={CalendarDays} size={20} />
          </span>
          ShiftCalc
        </div>
        <div className="eyebrow">UDOSTĘPNIONY PODGLĄD</div>
        <h1>Kalendarz służb</h1>
        <p>{formatRange(snapshot.from, snapshot.to)}</p>
      </header>
      <Calendar
        month={month}
        schedule={schedule}
        holidays={snapshot.holidays}
        onMonthChange={changeMonth}
        readOnly
        minMonth={minMonth}
        maxMonth={maxMonth}
        rangeStart={snapshot.from}
        rangeEnd={snapshot.to}
      />
      <footer className="shared-calendar-footer">
        Ten link pokazuje migawkę grafiku z chwili udostępnienia.
      </footer>
    </main>
  )
}
