import { Button } from '../ui/Button'
import type { ScheduledShift } from '../../types/schedule'

interface Props {
  date: string
  dayNumber: number
  inCurrentMonth: boolean
  isToday: boolean
  isSelectionStart?: boolean
  holiday?: string
  shift?: ScheduledShift
  onSelect: (date: string) => void
}

export function CalendarDayCell({
  date,
  dayNumber,
  inCurrentMonth,
  isToday,
  isSelectionStart = false,
  holiday,
  shift,
  onSelect,
}: Props) {
  const className = [
    'day-cell',
    !inCurrentMonth && 'muted-day',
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
      aria-label={`${date}${shift ? `, ${shift.name} ${shift.startTime}–${shift.endTime}` : ', wolne'}${holiday ? `, ${holiday}` : ''}`}
      onClick={() => onSelect(date)}
    >
      <span className="date-number">{dayNumber}</span>
      <span className="day-cell-content">
        {holiday && <span className="holiday-name">{holiday}</span>}
        {shift && (
          <span
            className={`event ${shift.source}`}
            style={{ borderLeftColor: shift.color, backgroundColor: `${shift.color}1f` }}
          >
            <span className="event-name">{shift.name}</span>
            <span className="event-time">
              {shift.startTime}–{shift.endTime}
            </span>
          </span>
        )}
      </span>
    </Button>
  )
}
