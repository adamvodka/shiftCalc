import { useMemo } from 'react'
import { resolveDay } from '../../features/schedule/scheduleEngine'
import type { Holiday, ScheduleState } from '../../types/schedule'

interface Props {
  month: Date
  schedule: ScheduleState
  holidays: Holiday[]
  onMonthChange: (month: Date) => void
  onDaySelect: (date: string) => void
}

const weekdays = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz']
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(new Date(2020, index, 1)),
)
const keyFor = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export function Calendar({
  month,
  schedule,
  holidays,
  onMonthChange,
  onDaySelect,
}: Props) {
  const days = useMemo(() => {
    const offset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const total = Math.ceil((offset + count) / 7) * 7
    return Array.from({ length: total }, (_, index) => {
      const date = new Date(month.getFullYear(), month.getMonth(), index - offset + 1)
      return { date, inCurrentMonth: date.getMonth() === month.getMonth() }
    })
  }, [month])
  const holidayByDate = new Map(holidays.map((holiday) => [holiday.date, holiday.name]))
  const todayKey = keyFor(new Date())
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 51 }, (_, index) => currentYear - 20 + index)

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
          <label className="calendar-select-label">
            <span className="visually-hidden">Miesiąc</span>
            <select
              aria-label="Miesiąc"
              value={month.getMonth()}
              onChange={(event) =>
                onMonthChange(
                  new Date(month.getFullYear(), Number(event.target.value), 1),
                )
              }
            >
              {monthNames.map((name, index) => (
                <option value={index} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="calendar-select-label year-select">
            <span className="visually-hidden">Rok</span>
            <select
              aria-label="Rok"
              value={month.getFullYear()}
              onChange={(event) =>
                onMonthChange(new Date(Number(event.target.value), month.getMonth(), 1))
              }
            >
              {years.map((year) => (
                <option value={year} key={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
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
      </div>
      <div className="calendar-grid">
        {weekdays.map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}
        {days.map(({ date, inCurrentMonth }) => {
          const key = keyFor(date)
          const shift = resolveDay(schedule, key)
          const holiday = holidayByDate.get(key)
          return (
            <button
              className={`day-cell${inCurrentMonth ? '' : ' muted-day'}${key === todayKey ? ' today-cell' : ''}${holiday ? ' holiday-cell' : ''}`}
              key={key}
              type="button"
              aria-label={`${key}${shift ? `, ${shift.name} ${shift.startTime}–${shift.endTime}` : ', wolne'}${holiday ? `, ${holiday}` : ''}`}
              onClick={() => onDaySelect(key)}
            >
              <span className="date-number">{date.getDate()}</span>
              {holiday && <span className="holiday-name">{holiday}</span>}
              {shift && (
                <span
                  className={`event ${shift.source}`}
                  style={{ borderLeftColor: shift.color }}
                >
                  {shift.name} · {shift.startTime}–{shift.endTime}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="calendar-footer">
        <div className="legend">
          {schedule.shiftDefinitions.map((definition) => (
            <span key={definition.id}>
              <i className="legend-dot" style={{ backgroundColor: definition.color }} />
              {definition.name}
            </span>
          ))}
          <span>
            <i className="legend-dot holiday" />
            Święto
          </span>
        </div>
        <span className="demo-note">Kliknij dzień, aby dodać lub zmienić służbę</span>
      </div>
    </section>
  )
}
