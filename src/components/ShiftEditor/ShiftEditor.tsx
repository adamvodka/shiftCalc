import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ShiftDefinition } from '../../types/schedule'

interface Props {
  date: string
  shiftId: string
  hasOverride: boolean
  canRestoreRotation: boolean
  definitions: ShiftDefinition[]
  onSave: (date: string, shiftId: string | null) => void
  onReset: (date: string) => void
  onClose: () => void
}

export function ShiftEditor({
  date,
  shiftId,
  hasOverride,
  canRestoreRotation,
  definitions,
  onSave,
  onReset,
  onClose,
}: Props) {
  const [selectedShiftId, setSelectedShiftId] = useState(shiftId)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(date, selectedShiftId || null)
  }

  const formattedDate = new Intl.DateTimeFormat('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <form
        className="shift-dialog"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="dialog-close"
          aria-label="Zamknij"
          onClick={onClose}
        >
          ×
        </button>
        <div className="eyebrow">EDYCJA GRAFIKU</div>
        <h2>{formattedDate}</h2>
        <label>
          Służba
          <select
            value={selectedShiftId}
            onChange={(event) => setSelectedShiftId(event.target.value)}
          >
            <option value="">Wolne · bez oznaczenia w kalendarzu</option>
            {definitions.map((definition) => (
              <option value={definition.id} key={definition.id}>
                {definition.name} · {definition.startTime}–{definition.endTime}
              </option>
            ))}
          </select>
        </label>
        <div className="dialog-actions">
          {hasOverride && (
            <button
              type="button"
              className="secondary-button"
              onClick={() => onReset(date)}
            >
              {canRestoreRotation ? 'Przywróć rotację' : 'Usuń ręczne oznaczenie'}
            </button>
          )}
          <button type="button" className="secondary-button" onClick={onClose}>
            Anuluj
          </button>
          <button className="primary-button">Zapisz</button>
        </div>
      </form>
    </div>
  )
}
