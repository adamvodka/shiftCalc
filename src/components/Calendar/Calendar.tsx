import { useMemo } from 'react'
import type { Holiday, Shift } from '../../types/schedule'

interface Props {
  month: Date
  shifts: Shift[]
  holidays: Holiday[]
  onMonthChange: (month: Date) => void
}
const weekdays = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz']
const keyFor = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export function Calendar({ month, shifts, holidays, onMonthChange }: Props) {
  const days = useMemo(() => {
    const offset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const total = Math.ceil((offset + count) / 7) * 7
    return Array.from({ length: total }, (_, index) => {
      const date = new Date(month.getFullYear(), month.getMonth(), index - offset + 1)
      return { date, inCurrentMonth: date.getMonth() === month.getMonth() }
    })
  }, [month])
  const shiftByDate = new Map(shifts.map((shift) => [shift.startsAt.slice(0, 10), shift]))
  const holidayByDate = new Map(holidays.map((holiday) => [holiday.date, holiday.name]))
  const todayKey = keyFor(new Date())

  return (
    <section className="calendar-card">
      <div className="calendar-toolbar">
        <div className="month-switch">
          <button
            className="arrow"
            aria-label="Poprzedni miesiąc"
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }
          >
            ‹
          </button>
          <h2>
            {new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' }).format(
              month,
            )}
          </h2>
          <button
            className="arrow"
            aria-label="Następny miesiąc"
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            ›
          </button>
          <button
            className="today-button"
            onClick={() =>
              onMonthChange(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
            }
          >
            Dzisiaj
          </button>
        </div>
        <button className="view-button">
          Miesiąc <span>⌄</span>
        </button>
      </div>
      <div className="calendar-grid">
        {weekdays.map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}
        {days.map(({ date, inCurrentMonth }) => {
          const key = keyFor(date)
          const shift = shiftByDate.get(key)
          const holiday = holidayByDate.get(key)
          return (
            <div
              className={`day-cell${inCurrentMonth ? '' : ' muted-day'}${key === todayKey ? ' today-cell' : ''}${holiday ? ' holiday-cell' : ''}`}
              key={key}
            >
              <div className="date-number">{date.getDate()}</div>
              {holiday && <div className="holiday-name">{holiday}</div>}
              {shift && (
                <div className={`event ${shift.kind}`}>
                  {shift.kind === 'day' ? '☀ Dzienna · 07–19' : '☾ Nocna · 19–07'}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="calendar-footer">
        <div className="legend">
          <span>
            <i className="legend-dot day" />
            Dzienna
          </span>
          <span>
            <i className="legend-dot night" />
            Nocna
          </span>
          <span>
            <i className="legend-dot holiday" />
            Święto
          </span>
        </div>
        <span className="demo-note">Podgląd demonstracyjny · zmiany przykładowe</span>
      </div>
    </section>
  )
}
