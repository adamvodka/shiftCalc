import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { CalendarPicker } from '../Calendar/CalendarPicker'
import { Button } from './Button'
import { Icon } from './Icon'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  min?: string
  max?: string
}

const weekdays = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd']
const monthNames = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(new Date(2020, month, 1)),
)

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function parseDate(value: string) {
  if (!value) return new Date()
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function DatePicker({ label, value, onChange, min, max }: Props) {
  const [open, setOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const selected = parseDate(value)
    return new Date(selected.getFullYear(), selected.getMonth(), 1)
  })
  const rootRef = useRef<HTMLDivElement>(null)
  const year = visibleMonth.getFullYear()
  const month = visibleMonth.getMonth()
  const offset = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 51 }, (_, index) => currentYear - 20 + index)

  useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const displayValue = value
    ? parseDate(value).toLocaleDateString('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Wybierz datę'

  return (
    <div className={`date-picker${open ? ' open' : ''}`} ref={rootRef}>
      <Button
        type="button"
        variant="secondary"
        className="date-picker-trigger"
        aria-label={`${label}: ${displayValue}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) {
            const selected = parseDate(value)
            setVisibleMonth(new Date(selected.getFullYear(), selected.getMonth(), 1))
          }
          setOpen((current) => !current)
        }}
      >
        <Icon icon={CalendarDays} size={16} />
        <span>{displayValue}</span>
      </Button>
      {open && (
        <div className="date-picker-popover" role="dialog" aria-label={label}>
          <div className="date-picker-toolbar">
            <Button
              type="button"
              variant="icon"
              className="arrow"
              aria-label="Poprzedni miesiąc"
              onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
            >
              <Icon icon={ChevronLeft} size={17} />
            </Button>
            <CalendarPicker
              label="Miesiąc"
              value={month}
              options={monthNames.map((option, index) => ({
                label: option,
                value: index,
              }))}
              onChange={(nextMonth) => setVisibleMonth(new Date(year, nextMonth, 1))}
            />
            <CalendarPicker
              label="Rok"
              className="year-select"
              value={year}
              options={years.map((option) => ({ label: String(option), value: option }))}
              onChange={(nextYear) => setVisibleMonth(new Date(nextYear, month, 1))}
            />
            <Button
              type="button"
              variant="icon"
              className="arrow"
              aria-label="Następny miesiąc"
              onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
            >
              <Icon icon={ChevronRight} size={17} />
            </Button>
          </div>
          <div
            className="date-picker-grid"
            role="grid"
            aria-label={displayMonthLabel(year, month)}
          >
            {weekdays.map((weekday) => (
              <span className="date-picker-weekday" role="columnheader" key={weekday}>
                {weekday}
              </span>
            ))}
            {Array.from({ length: 42 }, (_, index) => {
              const day = index - offset + 1
              if (day < 1 || day > daysInMonth) {
                return <span className="date-picker-empty" role="gridcell" key={index} />
              }
              const key = dateKey(new Date(year, month, day))
              const disabled = Boolean((min && key < min) || (max && key > max))
              const selected = key === value
              return (
                <Button
                  key={key}
                  type="button"
                  variant="quiet"
                  role="gridcell"
                  aria-selected={selected}
                  aria-label={parseDate(key).toLocaleDateString('pl-PL', {
                    dateStyle: 'full',
                  })}
                  className={`date-picker-day${selected ? ' selected' : ''}`}
                  disabled={disabled}
                  onClick={() => {
                    onChange(key)
                    setOpen(false)
                  }}
                >
                  {day}
                </Button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function displayMonthLabel(year: number, month: number) {
  return `${monthNames[month]} ${year}`
}
