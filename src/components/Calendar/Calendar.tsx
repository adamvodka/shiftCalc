import { useMemo, useRef } from 'react'
import { Fragment } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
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
  onDaySelect?: (date: string) => void
  selectionStart?: string | null
  swipeDisabled?: boolean
  readOnly?: boolean
  minMonth?: Date
  maxMonth?: Date
  rangeStart?: string
  rangeEnd?: string
  showWeekNumbers?: boolean
}

const weekdays = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Ndz']
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(new Date(2020, index, 1)),
)
const keyFor = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

function isoWeekNumber(date: Date) {
  const thursday = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  thursday.setUTCDate(thursday.getUTCDate() + 4 - (thursday.getUTCDay() || 7))
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1))
  return Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
}

export function Calendar({
  month,
  schedule,
  holidays,
  onMonthChange,
  onDaySelect,
  selectionStart,
  swipeDisabled = false,
  readOnly = false,
  minMonth,
  maxMonth,
  rangeStart,
  rangeEnd,
  showWeekNumbers = false,
}: Props) {
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const suppressSwipeClick = useRef(false)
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
  const monthIndex = month.getFullYear() * 12 + month.getMonth()
  const canGoPrevious =
    !minMonth || monthIndex > minMonth.getFullYear() * 12 + minMonth.getMonth()
  const canGoNext =
    !maxMonth || monthIndex < maxMonth.getFullYear() * 12 + maxMonth.getMonth()

  function startSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    suppressSwipeClick.current = false
    if (swipeDisabled || event.pointerType === 'mouse' || !event.isPrimary) {
      swipeStart.current = null
      return
    }
    swipeStart.current = { x: event.clientX, y: event.clientY }
  }

  function finishSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipeStart.current
    swipeStart.current = null
    if (!start || swipeDisabled) return
    const deltaX = event.clientX - start.x
    const deltaY = event.clientY - start.y
    if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return
    if ((deltaX > 0 && !canGoPrevious) || (deltaX < 0 && !canGoNext)) return
    suppressSwipeClick.current = true
    onMonthChange(
      new Date(month.getFullYear(), month.getMonth() + (deltaX < 0 ? 1 : -1), 1),
    )
  }

  return (
    <section className={`calendar-card${readOnly ? ' read-only-calendar' : ''}`}>
      <div className="calendar-toolbar">
        <div className="calendar-toolbar-left">
          <Button
            variant="icon"
            className="arrow"
            aria-label="Poprzedni miesiąc"
            disabled={!canGoPrevious}
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
            }
          >
            <Icon icon={ChevronLeft} size={19} />
          </Button>
          {readOnly ? (
            <strong className="shared-month-label">
              {monthNames[month.getMonth()]} {month.getFullYear()}
            </strong>
          ) : (
            <div className="month-switch">
              <CalendarPicker
                label="Miesiąc"
                value={month.getMonth()}
                options={monthNames.map((label, value) => ({ label, value }))}
                onChange={(value) =>
                  onMonthChange(new Date(month.getFullYear(), value, 1))
                }
              />
            </div>
          )}
          <Button
            variant="icon"
            className="arrow"
            aria-label="Następny miesiąc"
            disabled={!canGoNext}
            onClick={() =>
              onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
            }
          >
            <Icon icon={ChevronRight} size={19} />
          </Button>
          {!readOnly && (
            <Button
              variant="secondary"
              className="today-button"
              onClick={() =>
                onMonthChange(
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                )
              }
            >
              Dzisiaj
            </Button>
          )}
        </div>
        {!readOnly && (
          <div className="calendar-toolbar-right">
            <CalendarPicker
              label="Rok"
              className="year-select"
              value={month.getFullYear()}
              options={years.map((year) => ({ label: String(year), value: year }))}
              onChange={(value) => onMonthChange(new Date(value, month.getMonth(), 1))}
            />
          </div>
        )}
      </div>
      <div
        className={`calendar-grid${showWeekNumbers ? ' show-week-numbers' : ''}`}
        style={{ '--calendar-weeks': days.length / 7 } as CSSProperties}
        onPointerDown={startSwipe}
        onPointerUp={finishSwipe}
        onPointerCancel={() => {
          swipeStart.current = null
        }}
        onClickCapture={(event) => {
          if (!suppressSwipeClick.current) return
          event.preventDefault()
          event.stopPropagation()
          suppressSwipeClick.current = false
        }}
      >
        {showWeekNumbers && (
          <div className="weekday week-number-heading" aria-label="Numery tygodni">
            Tydz.
          </div>
        )}
        {weekdays.map((day) => (
          <div className="weekday" key={day}>
            {day}
          </div>
        ))}
        {days.map(({ date, inCurrentMonth }, index) => {
          const key = keyFor(date)
          const shift = resolveDay(schedule, key)
          const holiday = holidayByDate.get(key)
          return (
            <Fragment key={key}>
              {showWeekNumbers && index % 7 === 0 && (
                <div
                  className="week-number"
                  aria-label={`Tydzień ${isoWeekNumber(date)}`}
                >
                  {isoWeekNumber(date)}
                </div>
              )}
              <CalendarDayCell
                date={key}
                dayNumber={date.getDate()}
                inCurrentMonth={inCurrentMonth}
                isWeekend={date.getDay() === 0 || date.getDay() === 6}
                isToday={key === todayKey}
                outsideRange={
                  !!((rangeStart && key < rangeStart) || (rangeEnd && key > rangeEnd))
                }
                isSelectionStart={key === selectionStart}
                isCompensatoryDay={schedule.compensatoryDays.includes(key)}
                holiday={holiday}
                shift={shift}
                onSelect={onDaySelect}
              />
            </Fragment>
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
        <span className="demo-note">
          {readOnly
            ? 'Udostępniony widok kalendarza'
            : 'Kliknij dzień, aby dodać lub zmienić służbę'}
        </span>
      </div>
    </section>
  )
}
