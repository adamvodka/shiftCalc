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
  const [month, setMonth] = useState(() => monthStart(snapshot.from))
  const schedule = scheduleFromSharedSnapshot(snapshot)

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
        onMonthChange={setMonth}
        readOnly
        minMonth={monthStart(snapshot.from)}
        maxMonth={monthStart(snapshot.to)}
        rangeStart={snapshot.from}
        rangeEnd={snapshot.to}
      />
      <footer className="shared-calendar-footer">
        Ten link pokazuje migawkę grafiku z chwili udostępnienia.
      </footer>
    </main>
  )
}
