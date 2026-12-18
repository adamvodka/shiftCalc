import { Button } from '../ui/Button'
import { CircleArrowDown } from 'lucide-react'
import { Icon } from '../ui/Icon'
import type { CSSProperties } from 'react'
import type { ScheduledShift } from '../../types/schedule'

interface Props {
  date: string
  dayNumber: number
  inCurrentMonth: boolean
  isWeekend?: boolean
  isToday: boolean
  outsideRange?: boolean
  isSelectionStart?: boolean
  holiday?: string
  isCompensatoryDay?: boolean
  shift?: ScheduledShift
  onSelect?: (date: string) => void
}

export function CalendarDayCell({
  date,
  dayNumber,
  inCurrentMonth,
  isWeekend = false,
  isToday,
  outsideRange = false,
  isSelectionStart = false,
  holiday,
  isCompensatoryDay = false,
  shift,
  onSelect,
}: Props) {
  const className = [
    'day-cell',
    (!inCurrentMonth || outsideRange) && 'muted-day',
    isWeekend && 'weekend',
    isToday && 'today-cell',
    isSelectionStart && 'range-start-cell',
    holiday && 'holiday-cell',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Button
      variant="day"
      className={className}
      type="button"
      aria-label={`${date}${shift ? `, ${shift.name} ${shift.startTime}–${shift.endTime}` : ', wolne'}${holiday ? `, ${holiday}` : ''}${isCompensatoryDay ? ', odbiór nadgodzin' : ''}`}
      onClick={onSelect ? () => onSelect(date) : undefined}
    >
      <span className="date-header">
        <span className="date-number">{dayNumber}</span>
        {holiday && (
          <span
            className="holiday-indicator"
            title={holiday}
            aria-label={`Święto: ${holiday}`}
            role="img"
          />
        )}
        {isCompensatoryDay && (
          <span
            className="compensatory-indicator"
            title="Odbiór nadgodzin"
            role="img"
            aria-label="Odbiór nadgodzin"
          >
            <Icon icon={CircleArrowDown} size={14} />
          </span>
        )}
      </span>
      <span className="day-cell-content">
        {shift && (
          <span
            className={`event ${shift.kind} ${shift.source}`}
            style={{ '--shift-color': shift.color } as CSSProperties}
          >
            <span className="event-name">{shift.name}</span>
            <span className="event-mobile-label">
              {shift.kind === 'day' ? 'Dzień' : shift.kind === 'night' ? 'Noc' : 'Zmiana'}
            </span>
            <span className="event-time">
              {shift.startTime}–{shift.endTime}
            </span>
          </span>
        )}
      </span>
    </Button>
  )
}
