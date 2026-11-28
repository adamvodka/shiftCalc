import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CalendarDayCell } from './CalendarDayCell'
import { CalendarPicker } from './CalendarPicker'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { resolveDay } from '../../features/schedule/scheduleEngine'
import type { Holiday, ScheduleState } from '../../types/schedule'

interface Props {
  month: Date
  schedule: ScheduleState
  holidays: Holiday[]
  onMonthChange: (month: Date) => void
  onDaySelect: (date: string) => void
  selectionStart?: string | null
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
  selectionStart,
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
        <div className="calendar-toolbar-left">
          <Button
            variant="icon"
            className="arrow"
            aria-label="Poprzedni miesiąc"
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }
          >
            <Icon icon={ChevronLeft} size={19} />
          </Button>
          <div className="month-switch">
            <CalendarPicker
              label="Miesiąc"
              value={month.getMonth()}
              options={monthNames.map((label, value) => ({ label, value }))}
              onChange={(value) => onMonthChange(new Date(month.getFullYear(), value, 1))}
            />
          </div>
          <Button
            variant="icon"
            className="arrow"
            aria-label="Następny miesiąc"
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            <Icon icon={ChevronRight} size={19} />
          </Button>
          <Button
            variant="secondary"
            className="today-button"
            onClick={() =>
              onMonthChange(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
            }
          >
            Dzisiaj
          </Button>
        </div>
        <div className="calendar-toolbar-right">
          <CalendarPicker
            label="Rok"
            className="year-select"
            value={month.getFullYear()}
            options={years.map((year) => ({ label: String(year), value: year }))}
            onChange={(value) => onMonthChange(new Date(value, month.getMonth(), 1))}
          />
        </div>
      </div>
      <div
        className="calendar-grid"
        style={{ '--calendar-weeks': days.length / 7 } as CSSProperties}
      >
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
            <CalendarDayCell
              key={key}
              date={key}
              dayNumber={date.getDate()}
              inCurrentMonth={inCurrentMonth}
              isToday={key === todayKey}
              isSelectionStart={key === selectionStart}
              isCompensatoryDay={schedule.compensatoryDays.includes(key)}
              holiday={holiday}
              shift={shift}
              onSelect={onDaySelect}
            />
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
