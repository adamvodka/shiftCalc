import { useState } from 'react'
import type { FormEvent } from 'react'
import { Share2, Copy, Check } from 'lucide-react'
import type { ScheduleState } from '../../types/schedule'
import { DatePicker } from '../ui/DatePicker'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { createCalendarShareUrl } from '../../features/sharing/calendarShare'

interface Props {
  schedule: ScheduleState
  className?: string
  onRequestClose?: () => void
  menuItem?: boolean
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function monthStart(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`
}

function monthEnd(date: string) {
  const [year, month] = date.split('-').map(Number)
  return dateKey(new Date(year, month, 0))
}

function addMonths(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1)
}

export function CalendarShareAction({
  schedule,
  className = '',
  onRequestClose,
  menuItem = false,
}: Props) {
  const [open, setOpen] = useState(false)
  const [from, setFrom] = useState(() => monthStart(new Date()))
  const [to, setTo] = useState(() => monthStart(addMonths(new Date(), 2)))
  const [link, setLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const maxEnd = monthStart(addMonths(new Date(`${from}T12:00:00`), 11))

  function closeShare() {
    setOpen(false)
    onRequestClose?.()
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      setLink(await createCalendarShareUrl(schedule, from, monthEnd(to)))
      setCopied(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nie udało się utworzyć linku.')
    } finally {
      setBusy(false)
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setError('Nie udało się skopiować linku. Zaznacz go i skopiuj ręcznie.')
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        className={`share-calendar-button ${className}`.trim()}
        role={menuItem ? 'menuitem' : undefined}
        onClick={() => {
          setOpen(true)
          setError('')
        }}
      >
        <Icon icon={Share2} size={16} /> Udostępnij
      </Button>
      {open && (
        <div className="dialog-backdrop share-backdrop" onClick={closeShare}>
          <section
            className="share-calendar-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-calendar-title"
            onClick={(event) => event.stopPropagation()}
          >
            <Button
              type="button"
              variant="icon"
              className="dialog-close"
              aria-label="Zamknij"
              onClick={closeShare}
            >
              ×
            </Button>
            <div className="eyebrow">TYLKO DO ODCZYTU</div>
            <h2 id="share-calendar-title">Udostępnij kalendarz</h2>
            <p className="share-description">
              Wybierz miesiące. Link obejmie je w całości i pokaże dni, służby oraz święta
              — bez raportów, ustawień i oznaczeń Wysadek.
            </p>
            <form className="share-range-form" onSubmit={generate}>
              <label>
                Od miesiąca
                <DatePicker
                  label="Początek udostępnianego zakresu"
                  value={from}
                  monthStartOnly
                  onChange={(value) => {
                    setFrom(value)
                    if (to < value) setTo(value)
                    const latest = monthStart(
                      addMonths(new Date(`${value}T12:00:00`), 11),
                    )
                    if (to > latest) setTo(latest)
                  }}
                />
              </label>
              <label>
                Do miesiąca
                <DatePicker
                  label="Koniec udostępnianego zakresu"
                  value={to}
                  min={from}
                  max={maxEnd}
                  monthStartOnly
                  onChange={setTo}
                />
              </label>
              <p className="share-warning">
                Każdy, kto otrzyma link, będzie mógł zobaczyć ten grafik. Link zawiera
                migawkę i nie aktualizuje się po zmianach.
              </p>
              <Button
                type="submit"
                variant="primary"
                className="primary-button"
                disabled={busy}
              >
                {busy ? 'Tworzenie linku…' : 'Utwórz link'}
              </Button>
            </form>
            {link && (
              <div className="share-link-result">
                <input
                  aria-label="Link do udostępnionego kalendarza"
                  readOnly
                  value={link}
                />
                <Button
                  type="button"
                  variant="primary"
                  className="primary-button"
                  onClick={() => void copyLink()}
                >
                  <Icon icon={copied ? Check : Copy} size={15} />
                  {copied ? 'Skopiowano' : 'Kopiuj link'}
                </Button>
              </div>
            )}
            {error && (
              <p className="form-message error-message" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  )
}
