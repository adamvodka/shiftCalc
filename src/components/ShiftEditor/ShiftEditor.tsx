import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Shift, ShiftKind } from '../../types/schedule'

interface Props {
  onSave: (shift: Shift) => void
}

export function ShiftEditor({ onSave }: Props) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState('')
  const [kind, setKind] = useState<ShiftKind>('day')

  function localDateString() {
    const today = new Date()
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  }

  function nextDate(dateString: string) {
    const [year, month, day] = dateString.split('-').map(Number)
    return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const isDay = kind === 'day'
    onSave({
      id: crypto.randomUUID(),
      startsAt: `${date}T${isDay ? '07:00' : '19:00'}:00`,
      endsAt: `${isDay ? date : nextDate(date)}T${isDay ? '19:00' : '07:00'}:00`,
      kind,
    })
    setOpen(false)
  }

  return (
    <>
      <button
        className="primary-button"
        onClick={() => {
          setDate(localDateString())
          setOpen(true)
        }}
      >
        <span>＋</span> Dodaj zmianę
      </button>
      {open && (
        <div className="dialog-backdrop" onClick={() => setOpen(false)}>
          <form
            className="shift-dialog"
            onSubmit={submit}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="dialog-close"
              aria-label="Zamknij"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
            <div className="eyebrow">NOWA SŁUŻBA</div>
            <h2>Dodaj zmianę</h2>
            <label>
              Data
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </label>
            <label>
              Rodzaj
              <select
                value={kind}
                onChange={(event) => setKind(event.target.value as ShiftKind)}
              >
                <option value="day">Dzienna</option>
                <option value="night">Nocna</option>
              </select>
            </label>
            <label>
              Godziny
              <input
                value={kind === 'day' ? '07:00 – 19:00 · 12 h' : '19:00 – 07:00 · 12 h'}
                disabled
              />
            </label>
            <div className="dialog-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setOpen(false)}
              >
                Anuluj
              </button>
              <button className="primary-button">Dodaj do grafiku</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
