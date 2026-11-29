import { useEffect, useRef, useState } from 'react'
import { Clock3, Plus, Repeat2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { CalendarShareAction } from './CalendarShareAction'
import type { ScheduleState } from '../../types/schedule'

interface Props {
  onAddShift: () => void
  onAddRotation: () => void
  canAddRotation: boolean
  floating?: boolean
  schedule: ScheduleState
}

export function CalendarAddMenu({
  onAddShift,
  onAddRotation,
  canAddRotation,
  floating = false,
  schedule,
}: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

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

  return (
    <div
      className={`calendar-add-menu${floating ? ' floating-add-menu' : ''}`}
      ref={rootRef}
    >
      <Button
        type="button"
        variant="primary"
        className={`primary-button add-menu-trigger${floating ? ' floating-add-trigger' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Dodaj do kalendarza"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="add-trigger-icon">
          <Icon icon={Plus} size={16} />
        </span>
        Dodaj
      </Button>
      {open && (
        <div className="calendar-add-options" role="menu">
          <Button
            type="button"
            variant="quiet"
            role="menuitem"
            className="calendar-add-option"
            onClick={() => {
              setOpen(false)
              onAddShift()
            }}
          >
            <span className="add-option-icon">
              <Icon icon={Clock3} size={18} />
            </span>
            <span>
              <strong>Dodaj zmianę</strong>
              <small>Wybierz dzień w kalendarzu</small>
            </span>
          </Button>
          <Button
            type="button"
            variant="quiet"
            role="menuitem"
            className="calendar-add-option"
            disabled={!canAddRotation}
            onClick={() => {
              setOpen(false)
              onAddRotation()
            }}
          >
            <span className="add-option-icon">
              <Icon icon={Repeat2} size={18} />
            </span>
            <span>
              <strong>Dodaj rotację</strong>
              <small>Przypisz cykl do zakresu dat</small>
            </span>
          </Button>
          <CalendarShareAction
            schedule={schedule}
            className="share-add-option"
            menuItem
            onRequestClose={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  )
}
