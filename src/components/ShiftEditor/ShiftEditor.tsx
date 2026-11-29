import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ShiftDefinition } from '../../types/schedule'
import { Button } from '../ui/Button'
import { CalendarPicker } from '../Calendar/CalendarPicker'

interface Props {
  date: string
  holiday?: string
  shiftId: string
  isCompensatoryDay: boolean
  hasOverride: boolean
  canRestoreRotation: boolean
  definitions: ShiftDefinition[]
  onSave: (date: string, shiftId: string | null, isCompensatoryDay: boolean) => void
  onReset: (date: string) => void
  onClose: () => void
}

export function ShiftEditor({
  date,
  holiday,
  shiftId,
  isCompensatoryDay,
  hasOverride,
  canRestoreRotation,
  definitions,
  onSave,
  onReset,
  onClose,
}: Props) {
  const [selectedShiftId, setSelectedShiftId] = useState(shiftId)
  const [compensatoryDay, setCompensatoryDay] = useState(isCompensatoryDay)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(date, selectedShiftId || null, compensatoryDay)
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
        <Button
          variant="icon"
          type="button"
          className="dialog-close"
          aria-label="Zamknij"
          onClick={onClose}
        >
          ×
        </Button>
        <div className="eyebrow">EDYCJA GRAFIKU</div>
        <h2>{formattedDate}</h2>
        {holiday && (
          <p className="shift-dialog-holiday">
            <span aria-hidden="true" />
            {holiday}
          </p>
        )}
        <div className="shift-dialog-field">
          <span>Służba</span>
          <CalendarPicker
            label="Służba"
            value={selectedShiftId}
            options={[
              { value: '', label: 'Wolne · bez oznaczenia w kalendarzu' },
              ...definitions.map((definition) => ({
                value: definition.id,
                label: `${definition.name} · ${definition.startTime}–${definition.endTime}`,
              })),
            ]}
            onChange={setSelectedShiftId}
            matchTriggerWidth
          />
        </div>
        <label className="compensatory-toggle">
          <input
            type="checkbox"
            checked={compensatoryDay}
            onChange={(event) => setCompensatoryDay(event.target.checked)}
          />
          <span>
            <strong>Wysadka</strong>
            <small>
              Oznaczenie dnia odbioru nadgodzin; na razie nie zmienia raportu godzin.
            </small>
          </span>
        </label>
        <div className="dialog-actions">
          {hasOverride && (
            <Button
              variant="secondary"
              type="button"
              className="secondary-button"
              onClick={() => onReset(date)}
            >
              {canRestoreRotation ? 'Przywróć rotację' : 'Usuń ręczne oznaczenie'}
            </Button>
          )}
          <Button
            variant="secondary"
            type="button"
            className="secondary-button"
            onClick={onClose}
          >
            Anuluj
          </Button>
          <Button variant="primary" className="primary-button">
            Zapisz
          </Button>
        </div>
      </form>
    </div>
  )
}
