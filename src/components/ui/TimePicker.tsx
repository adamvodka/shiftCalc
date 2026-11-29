import { useEffect, useRef, useState } from 'react'
import { Clock3 } from 'lucide-react'
import { CalendarPicker } from '../Calendar/CalendarPicker'
import { Button } from './Button'
import { Icon } from './Icon'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
}

const hourOptions = Array.from({ length: 24 }, (_, hour) => ({
  label: String(hour).padStart(2, '0'),
  value: hour,
}))
const minuteOptions = Array.from({ length: 60 }, (_, minute) => ({
  label: String(minute).padStart(2, '0'),
  value: minute,
}))

export function TimePicker({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const [rawHour = '07', rawMinute = '00'] = value.split(':')
  const hour = Number(rawHour)
  const minute = Number(rawMinute)

  useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (!(event.target instanceof Node) || rootRef.current?.contains(event.target))
        return
      if (
        event.target instanceof Element &&
        event.target.closest<HTMLElement>('[data-popover-parent]')?.dataset
          .popoverParent === 'time-picker-popover'
      )
        return
      setOpen(false)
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

  function updateTime(nextHour: number, nextMinute: number) {
    onChange(
      `${String(nextHour).padStart(2, '0')}:${String(nextMinute).padStart(2, '0')}`,
    )
  }

  return (
    <div className={`time-picker${open ? ' open' : ''}`} ref={rootRef}>
      <Button
        type="button"
        variant="secondary"
        className="time-picker-trigger"
        aria-label={`${label}: ${value}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Icon icon={Clock3} size={16} />
        <span>{value}</span>
      </Button>
      {open && (
        <div className="time-picker-popover" role="dialog" aria-label={label}>
          <CalendarPicker
            label="Godzina"
            className="time-picker-part"
            value={hour}
            options={hourOptions}
            onChange={(nextHour) => updateTime(nextHour, minute)}
            portalParent="time-picker-popover"
          />
          <span className="time-picker-separator" aria-hidden="true">
            :
          </span>
          <CalendarPicker
            label="Minuta"
            className="time-picker-part"
            value={minute}
            options={minuteOptions}
            onChange={(nextMinute) => updateTime(hour, nextMinute)}
            portalParent="time-picker-popover"
          />
        </div>
      )}
    </div>
  )
}
