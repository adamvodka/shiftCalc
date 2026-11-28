import { useState } from 'react'
import type { FormEvent } from 'react'
import type { ScheduleState, ShiftDefinition } from '../../types/schedule'
import { ColorPicker } from './ColorPicker'
import { Button } from '../ui/Button'
import { TimePicker } from '../ui/TimePicker'

interface Props {
  schedule: ScheduleState
  onChange: (schedule: ScheduleState) => void
}
type EditableShift = Omit<ShiftDefinition, 'id'> & { id?: string }

const emptyShift: EditableShift = {
  name: '',
  startTime: '07:00',
  endTime: '19:00',
  color: '#6558e8',
  kind: 'custom',
}

function hoursFor(shift: ShiftDefinition) {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  let duration = toMinutes(shift.endTime) - toMinutes(shift.startTime)
  if (duration <= 0) duration += 24 * 60
  return duration / 60
}

export function ShiftSettings({ schedule, onChange }: Props) {
  const [draft, setDraft] = useState<EditableShift | null>(null)
  const [error, setError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft || draft.startTime === draft.endTime) {
      setError('Godzina końca musi różnić się od godziny rozpoczęcia.')
      return
    }
    const definition: ShiftDefinition = { ...draft, id: draft.id ?? crypto.randomUUID() }
    const definitions = draft.id
      ? schedule.shiftDefinitions.map((item) =>
          item.id === draft.id ? definition : item,
        )
      : [...schedule.shiftDefinitions, definition]
    onChange({ ...schedule, shiftDefinitions: definitions })
    setDraft(null)
    setError('')
  }

  function remove(definition: ShiftDefinition) {
    const inRotation = schedule.rotations.some((rotation) =>
      rotation.steps.some(
        (step) => step.type === 'shift' && step.shiftId === definition.id,
      ),
    )
    const onSchedule = schedule.overrides.some(
      (override) => override.shiftId === definition.id,
    )
    if (inRotation || onSchedule) {
      setError('Tej zmiany używa grafik lub rotacja. Usuń najpierw powiązania.')
      return
    }
    if (!window.confirm(`Usunąć zmianę „${definition.name}”?`)) return
    onChange({
      ...schedule,
      shiftDefinitions: schedule.shiftDefinitions.filter(
        (item) => item.id !== definition.id,
      ),
    })
    setError('')
  }

  return (
    <section className="settings-section">
      <div className="settings-intro">
        <div>
          <h2>Rodzaje zmian</h2>
          <p>Zdefiniuj nazwy i godziny. Zmiana nocna może kończyć się następnego dnia.</p>
        </div>
        {!draft && (
          <Button
            variant="primary"
            className="primary-button"
            onClick={() => setDraft({ ...emptyShift })}
          >
            ＋ Nowa zmiana
          </Button>
        )}
      </div>
      {error && (
        <p className="form-message error-message" role="alert">
          {error}
        </p>
      )}
      <div className="definition-list">
        {schedule.shiftDefinitions.map((definition) => (
          <article className="definition-row" key={definition.id}>
            <i
              className="definition-color"
              style={{ backgroundColor: definition.color }}
            />
            <div className="definition-main">
              <strong>{definition.name}</strong>
              <span>
                {definition.startTime}–{definition.endTime} · {hoursFor(definition)} godz.
              </span>
            </div>
            <Button
              variant="quiet"
              className="text-button"
              onClick={() => {
                setDraft({ ...definition })
                setError('')
              }}
            >
              Edytuj
            </Button>
            <Button
              variant="quiet"
              className="text-button danger-text"
              onClick={() => remove(definition)}
            >
              Usuń
            </Button>
          </article>
        ))}
        {schedule.shiftDefinitions.length === 0 && (
          <p className="empty-state">
            Dodaj co najmniej jedną zmianę, aby tworzyć rotacje.
          </p>
        )}
      </div>
      {draft && (
        <form className="settings-form" onSubmit={save}>
          <h3>{draft.id ? 'Edytuj zmianę' : 'Nowa zmiana'}</h3>
          <div className="shift-definition-fields">
            <div className="shift-form-field shift-name-field">
              <span id="shift-name-label">Nazwa</span>
              <input
                aria-labelledby="shift-name-label"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="np. Dzienna"
                required
              />
            </div>
            <div className="shift-form-field">
              <span>Kolor</span>
              <ColorPicker
                color={draft.color}
                onChange={(color) => setDraft({ ...draft, color })}
              />
            </div>
            <div className="shift-time-fields">
              <div className="shift-form-field">
                <span>Rozpoczęcie</span>
                <TimePicker
                  label="Godzina rozpoczęcia"
                  value={draft.startTime}
                  onChange={(startTime) => setDraft({ ...draft, startTime })}
                />
              </div>
              <div className="shift-form-field">
                <span>Zakończenie</span>
                <TimePicker
                  label="Godzina zakończenia"
                  value={draft.endTime}
                  onChange={(endTime) => setDraft({ ...draft, endTime })}
                />
              </div>
            </div>
          </div>
          <p className="form-hint">
            Jeśli koniec wypada wcześniej niż początek, zmiana kończy się następnego dnia.
          </p>
          <div className="dialog-actions">
            <Button
              variant="secondary"
              type="button"
              className="secondary-button"
              onClick={() => {
                setDraft(null)
                setError('')
              }}
            >
              Anuluj
            </Button>
            <Button variant="primary" className="primary-button">
              Zapisz zmianę
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
