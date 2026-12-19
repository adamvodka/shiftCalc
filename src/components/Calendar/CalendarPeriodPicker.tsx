import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface Props {
  month: Date
  onMonthChange: (month: Date) => void
  className?: string
  previousDisabled?: boolean
  nextDisabled?: boolean
}

interface Period {
  month: number
  year: number
}

const rowHeight = 40
const wheelHeight = 200
const wheelPadding = (wheelHeight - rowHeight) / 2
const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(new Date(2020, index, 1)),
)

export function CalendarPeriodPicker({
  month,
  onMonthChange,
  className = '',
  previousDisabled = false,
  nextDisabled = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Period>({
    month: month.getMonth(),
    year: month.getFullYear(),
  })
  const [theme, setTheme] = useState<string>()
  const rootRef = useRef<HTMLDivElement>(null)
  const monthWheelRef = useRef<HTMLDivElement>(null)
  const yearWheelRef = useRef<HTMLDivElement>(null)
  const currentYear = new Date().getFullYear()
  const firstYear = Math.min(currentYear - 5, month.getFullYear())
  const lastYear = Math.max(currentYear + 5, month.getFullYear())
  const years = Array.from(
    { length: lastYear - firstYear + 1 },
    (_, index) => firstYear + index,
  )
  const monthOptions = Array.from({ length: years.length * 12 }, (_, index) => index)

  useLayoutEffect(() => {
    if (!open) return
    monthWheelRef.current?.scrollTo({
      top: ((month.getFullYear() - firstYear) * 12 + month.getMonth()) * rowHeight,
      behavior: 'instant',
    })
    yearWheelRef.current?.scrollTo({
      top: (month.getFullYear() - firstYear) * rowHeight,
      behavior: 'instant',
    })
  }, [open, month, firstYear])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        rootRef.current
          ?.querySelector<HTMLButtonElement>('.calendar-period-trigger')
          ?.focus()
      }
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function openPicker() {
    setDraft({ month: month.getMonth(), year: month.getFullYear() })
    setTheme(rootRef.current?.closest<HTMLElement>('[data-theme]')?.dataset.theme)
    setOpen(true)
  }

  function closePicker() {
    setOpen(false)
    rootRef.current?.querySelector<HTMLButtonElement>('.calendar-period-trigger')?.focus()
  }

  function updateMonthFromScroll(element: HTMLDivElement) {
    const index = Math.min(
      monthOptions.length - 1,
      Math.max(0, Math.round(element.scrollTop / rowHeight)),
    )
    const year = firstYear + Math.floor(index / 12)
    const selectedMonth = index % 12
    const yearIndex = year - firstYear
    if (
      yearWheelRef.current &&
      Math.round(yearWheelRef.current.scrollTop / rowHeight) !== yearIndex
    ) {
      yearWheelRef.current.scrollTo({
        top: yearIndex * rowHeight,
        behavior: 'instant',
      })
    }
    setDraft((current) =>
      current.year === year && current.month === selectedMonth
        ? current
        : { month: selectedMonth, year },
    )
  }

  function updateYearFromScroll(element: HTMLDivElement) {
    const index = Math.min(
      years.length - 1,
      Math.max(0, Math.round(element.scrollTop / rowHeight)),
    )
    const year = years[index]
    const monthIndex = index * 12 + draft.month
    if (
      monthWheelRef.current &&
      Math.round(monthWheelRef.current.scrollTop / rowHeight) !== monthIndex
    ) {
      monthWheelRef.current.scrollTo({
        top: monthIndex * rowHeight,
        behavior: 'instant',
      })
    }
    setDraft((current) => (current.year === year ? current : { ...current, year }))
  }

  function selectMonth(value: number) {
    const year = firstYear + Math.floor(value / 12)
    const selectedMonth = value % 12
    setDraft({ month: selectedMonth, year })
    monthWheelRef.current?.scrollTo({
      top: value * rowHeight,
      behavior: 'instant',
    })
    yearWheelRef.current?.scrollTo({
      top: (year - firstYear) * rowHeight,
      behavior: 'instant',
    })
  }

  function selectYear(value: number) {
    setDraft((current) => ({ ...current, year: value }))
    yearWheelRef.current?.scrollTo({
      top: (value - firstYear) * rowHeight,
      behavior: 'instant',
    })
    monthWheelRef.current?.scrollTo({
      top: ((value - firstYear) * 12 + draft.month) * rowHeight,
      behavior: 'instant',
    })
  }

  function renderWheel(
    label: string,
    items: number[],
    value: number,
    wheelRef: RefObject<HTMLDivElement>,
    onScroll: (element: HTMLDivElement) => void,
    onSelect: (value: number) => void,
    format: (value: number) => string,
  ) {
    return (
      <div className="calendar-period-wheel-column">
        <span className="calendar-period-wheel-label">{label}</span>
        <div
          className="calendar-period-wheel"
          role="listbox"
          aria-label={label}
          ref={wheelRef}
          onScroll={(event) => onScroll(event.currentTarget)}
        >
          <div className="calendar-period-wheel-items">
            {items.map((item) => (
              <button
                type="button"
                role="option"
                aria-selected={item === value}
                className={`calendar-period-wheel-option${item === value ? ' selected' : ''}`}
                key={item}
                onClick={() => onSelect(item)}
              >
                {format(item)}
              </button>
            ))}
          </div>
          <span className="calendar-period-wheel-highlight" />
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={`calendar-period-picker ${className}`} ref={rootRef}>
        <Button
          type="button"
          variant="icon"
          className="arrow"
          aria-label="Poprzedni miesiąc"
          disabled={previousDisabled}
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
          }
        >
          <Icon icon={ChevronLeft} size={19} />
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="calendar-period-trigger"
          aria-label={`Wybierz miesiąc i rok: ${monthNames[month.getMonth()]} ${month.getFullYear()}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openPicker}
        >
          <span>
            {monthNames[month.getMonth()]} {month.getFullYear()}
          </span>
          <Icon icon={ChevronDown} className="calendar-period-chevron" size={15} />
        </Button>
        <Button
          type="button"
          variant="icon"
          className="arrow"
          aria-label="Następny miesiąc"
          disabled={nextDisabled}
          onClick={() =>
            onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
          }
        >
          <Icon icon={ChevronRight} size={19} />
        </Button>
      </div>
      {open &&
        createPortal(
          <div
            className="calendar-period-backdrop"
            data-theme={theme}
            onClick={(event) => {
              if (event.target === event.currentTarget) closePicker()
            }}
          >
            <section
              className="calendar-period-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="calendar-period-title"
            >
              <header className="calendar-period-header">
                <Button type="button" variant="quiet" onClick={closePicker}>
                  Anuluj
                </Button>
                <h2 id="calendar-period-title">Wybierz miesiąc i rok</h2>
                <Button
                  type="button"
                  variant="quiet"
                  className="calendar-period-done"
                  onClick={() => {
                    onMonthChange(new Date(draft.year, draft.month, 1))
                    closePicker()
                  }}
                >
                  Gotowe
                </Button>
              </header>
              <div
                className="calendar-period-wheels"
                style={{ '--wheel-padding': `${wheelPadding}px` } as CSSProperties}
              >
                {renderWheel(
                  'Miesiąc',
                  monthOptions,
                  (draft.year - firstYear) * 12 + draft.month,
                  monthWheelRef,
                  updateMonthFromScroll,
                  selectMonth,
                  (value) => monthNames[value % 12],
                )}
                {renderWheel(
                  'Rok',
                  years,
                  draft.year,
                  yearWheelRef,
                  updateYearFromScroll,
                  selectYear,
                  String,
                )}
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  )
}
