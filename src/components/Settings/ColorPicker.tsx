import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface Props {
  color: string
  onChange: (color: string) => void
}

const colors = [
  '#6659e9',
  '#5384c8',
  '#33a985',
  '#e48970',
  '#d05e76',
  '#9a69c4',
  '#d39a36',
  '#447c72',
  '#596579',
  '#e2bd4c',
  '#7b8190',
  '#202338',
]

export function ColorPicker({ color, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [hex, setHex] = useState(color)
  const pickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => setHex(color), [color])

  useEffect(() => {
    if (!open) return
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        if (/^#[\da-fA-F]{6}$/.test(hex)) onChange(hex)
        else setHex(color)
        setOpen(false)
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setHex(color)
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [color, hex, onChange, open])

  return (
    <div className="color-picker" ref={pickerRef}>
      <Button
        variant="quiet"
        type="button"
        className="color-picker-trigger"
        aria-expanded={open}
        aria-label={`Kolor zmiany ${color}`}
        onClick={() => setOpen((current) => !current)}
      >
        <i style={{ backgroundColor: color }} />
        <span>{color.toUpperCase()}</span>
        <Icon icon={ChevronDown} className="color-picker-chevron" size={15} />
      </Button>
      {open && (
        <div className="color-picker-popover" aria-label="Wybierz kolor">
          <div className="color-swatches">
            {colors.map((swatch) => (
              <Button
                variant="quiet"
                type="button"
                key={swatch}
                aria-label={`Wybierz kolor ${swatch}`}
                aria-pressed={color.toLowerCase() === swatch}
                className={color.toLowerCase() === swatch ? 'chosen' : ''}
                style={{ backgroundColor: swatch }}
                onClick={() => {
                  onChange(swatch)
                  setOpen(false)
                }}
              />
            ))}
          </div>
          <label>
            Własny kolor
            <input
              aria-label="Własny kolor w formacie HEX"
              value={hex}
              maxLength={7}
              onChange={(event) => setHex(event.target.value)}
              onBlur={() => {
                if (/^#[\da-fA-F]{6}$/.test(hex)) onChange(hex)
                else setHex(color)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  if (/^#[\da-fA-F]{6}$/.test(hex)) onChange(hex)
                }
              }}
            />
          </label>
        </div>
      )}
    </div>
  )
}
