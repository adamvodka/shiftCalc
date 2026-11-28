import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface Option {
  value: number
  label: string
}

interface Props {
  label: string
  value: number
  options: Option[]
  onChange: (value: number) => void
  className?: string
}

export function CalendarPicker({
  label,
  value,
  options,
  onChange,
  className = '',
}: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.value === value)

  useEffect(() => {
    if (!open) return
    const list = optionsRef.current
    const selectedOption = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!list || !selectedOption) return
    list.scrollTop = Math.max(
      0,
      selectedOption.offsetTop - (list.clientHeight - selectedOption.clientHeight) / 2,
    )
  }, [open, value])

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
    <div className={`calendar-picker${open ? ' open' : ''} ${className}`} ref={rootRef}>
      <Button
        type="button"
        variant="quiet"
        className="calendar-picker-trigger"
        aria-label={`${label}: ${selected?.label ?? value}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selected?.label ?? value}</span>
        <Icon icon={ChevronDown} className="picker-chevron" size={15} />
      </Button>
      {open && (
        <div
          className="calendar-picker-options"
          role="listbox"
          aria-label={label}
          ref={optionsRef}
        >
          {options.map((option) => (
            <Button
              type="button"
              variant="quiet"
              role="option"
              aria-selected={option.value === value}
              className={
                option.value === value
                  ? 'calendar-picker-option selected'
                  : 'calendar-picker-option'
              }
              key={option.value}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
