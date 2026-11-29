import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface Option<T extends string | number> {
  value: T
  label: string
}

interface Props<T extends string | number> {
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
  className?: string
  matchTriggerWidth?: boolean
  portalParent?: 'date-picker-popover' | 'time-picker-popover'
}

interface PopupPosition {
  left: number
  top: number
  maxHeight: number
  width?: number
  theme?: string
}

export function CalendarPicker<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className = '',
  matchTriggerWidth = false,
  portalParent,
}: Props<T>) {
  const [open, setOpen] = useState(false)
  const [popupPosition, setPopupPosition] = useState<PopupPosition | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.value === value)
  const isYearPicker = className.split(/\s+/).includes('year-select')
  const isTimePicker = portalParent === 'time-picker-popover'

  function updatePopupPosition() {
    const trigger = rootRef.current?.querySelector<HTMLButtonElement>(
      '.calendar-picker-trigger',
    )
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const viewportPadding = 8
    const gap = 7
    const estimatedWidth = isYearPicker ? 95 : 150
    const estimatedHeight = isYearPicker ? 220 : 440
    const availableAbove = rect.top - viewportPadding - gap
    const availableBelow = window.innerHeight - rect.bottom - viewportPadding - gap
    const openAbove =
      availableBelow < Math.min(estimatedHeight, 240) && availableAbove > availableBelow
    const maxHeight = Math.max(
      100,
      Math.min(estimatedHeight, openAbove ? availableAbove : availableBelow),
    )
    const desiredWidth = matchTriggerWidth ? rect.width : estimatedWidth
    const width = Math.min(desiredWidth, window.innerWidth - viewportPadding * 2)
    const left = isYearPicker ? rect.right - width : rect.left
    const top = openAbove ? rect.top - maxHeight - gap : rect.bottom + gap
    const theme = rootRef.current?.closest<HTMLElement>('[data-theme]')?.dataset.theme

    setPopupPosition({
      left: Math.max(
        viewportPadding,
        Math.min(left, window.innerWidth - width - viewportPadding),
      ),
      top: Math.max(viewportPadding, top),
      maxHeight,
      width: matchTriggerWidth ? width : undefined,
      theme,
    })
  }

  useLayoutEffect(() => {
    if (open) updatePopupPosition()
  }, [open])

  useEffect(() => {
    if (!open) return
    const reposition = () => updatePopupPosition()
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [open])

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
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target) &&
        !optionsRef.current?.contains(event.target)
      ) {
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
      {open &&
        popupPosition &&
        createPortal(
          <div
            className={`calendar-picker-options${isYearPicker ? ' year-select' : ''}${isTimePicker ? ' time-picker-options' : ''}`}
            role="listbox"
            aria-label={label}
            ref={optionsRef}
            data-theme={popupPosition.theme}
            data-popover-parent={portalParent}
            style={{
              position: 'fixed',
              zIndex: 100,
              left: popupPosition.left,
              top: popupPosition.top,
              maxHeight: popupPosition.maxHeight,
              width: popupPosition.width,
            }}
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
          </div>,
          document.body,
        )}
    </div>
  )
}
