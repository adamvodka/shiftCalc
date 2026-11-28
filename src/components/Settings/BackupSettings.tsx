import { useEffect, useRef, useState } from 'react'
import { Download, HardDriveDownload, Upload } from 'lucide-react'
import type { ScheduleState } from '../../types/schedule'
import {
  getGoogleDriveClientId,
  loadBackupFromGoogleDrive,
  preloadGoogleIdentity,
  saveBackupToGoogleDrive,
} from '../../services/backup/googleDriveBackup'
import {
  downloadScheduleBackup,
  parseScheduleBackup,
} from '../../services/backup/scheduleBackup'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

interface Props {
  schedule: ScheduleState
  onChange: (schedule: ScheduleState) => void
}

interface PendingRestore {
  schedule: ScheduleState
  createdAt?: string
  modifiedTime?: string
  source: string
}

function summary(schedule: ScheduleState) {
  return `${schedule.shiftDefinitions.length} rodzajów zmian, ${schedule.rotations.length} rotacji i ${schedule.plans.length} zakresów`
}

export function BackupSettings({ schedule, onChange }: Props) {
  const [pending, setPending] = useState<PendingRestore | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [driveReady, setDriveReady] = useState(false)
  const [driveLoadError, setDriveLoadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const clientId = getGoogleDriveClientId()

  useEffect(() => {
    if (!clientId) return
    preloadGoogleIdentity()
      .then(() => setDriveReady(true))
      .catch((reason: unknown) => {
        setDriveReady(false)
        setDriveLoadError(
          reason instanceof Error ? reason.message : 'Google nie jest dostępne.',
        )
      })
  }, [clientId])

  async function chooseBackup(file?: File) {
    if (!file) return
    setError('')
    setMessage('')
    try {
      const backup = parseScheduleBackup(await file.text())
      setPending({
        schedule: backup.schedule,
        createdAt: backup.createdAt,
        source: file.name,
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nie udało się odczytać kopii.')
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  function restoreBackup() {
    if (!pending) return
    const accepted = window.confirm(
      `Zastąpić aktualne dane kopią „${pending.source}”? ${summary(pending.schedule)}.`,
    )
    if (!accepted) return
    onChange(pending.schedule)
    setPending(null)
    setError('')
    setMessage('Kopia została przywrócona.')
  }

  async function saveToDrive() {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await saveBackupToGoogleDrive(schedule, clientId)
      setMessage('Kopia została zapisana na Google Drive.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nie udało się zapisać kopii.')
    } finally {
      setBusy(false)
    }
  }

  async function prepareDriveRestore() {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = await loadBackupFromGoogleDrive(clientId)
      setPending({
        schedule: result.backup.schedule,
        createdAt: result.backup.createdAt,
        modifiedTime: result.modifiedTime,
        source: 'Google Drive · ShiftCalc-backup.json',
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nie udało się pobrać kopii.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="settings-section backup-settings">
      <div className="settings-intro">
        <div>
          <h2>Kopie zapasowe</h2>
          <p>Zapisuj i przywracaj grafik tylko wtedy, gdy tego potrzebujesz.</p>
        </div>
      </div>

      <article className="backup-card">
        <div className="backup-card-heading">
          <span className="backup-icon">
            <Icon icon={Download} size={18} />
          </span>
          <div>
            <h3>Kopia na tym urządzeniu</h3>
            <p>Pobierz plik JSON albo przywróć wcześniej zapisaną kopię.</p>
          </div>
        </div>
        <div className="backup-actions">
          <Button
            type="button"
            variant="secondary"
            className="secondary-button"
            onClick={() => {
              downloadScheduleBackup(schedule)
              setMessage('Plik kopii został pobrany.')
              setError('')
            }}
          >
            <Icon icon={Download} size={15} /> Eksportuj kopię
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="secondary-button"
            onClick={() => fileRef.current?.click()}
          >
            <Icon icon={Upload} size={15} /> Wybierz plik do importu
          </Button>
          <input
            ref={fileRef}
            className="visually-hidden"
            type="file"
            accept="application/json,.json"
            onChange={(event) => void chooseBackup(event.target.files?.[0])}
          />
        </div>
      </article>

      <article className="backup-card">
        <div className="backup-card-heading">
          <span className="backup-icon drive">
            <Icon icon={HardDriveDownload} size={18} />
          </span>
          <div>
            <h3>Google Drive</h3>
            <p>
              Ręczna kopia w Twoim Google Drive. ShiftCalc nie tworzy osobnego konta, ale
              wymaga zgody na dostęp do pliku kopii.
            </p>
          </div>
        </div>
        {clientId ? (
          <div className="backup-actions">
            <Button
              type="button"
              variant="primary"
              className="primary-button"
              disabled={!driveReady || busy}
              onClick={() => void saveToDrive()}
            >
              <Icon icon={Download} size={15} /> Zapisz kopię w Drive
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="secondary-button"
              disabled={!driveReady || busy}
              onClick={() => void prepareDriveRestore()}
            >
              <Icon icon={Upload} size={15} /> Wczytaj kopię z Drive
            </Button>
            {!driveReady && (
              <span className="backup-hint">
                {driveLoadError || 'Łączenie z Google…'}
              </span>
            )}
          </div>
        ) : (
          <p className="backup-hint">
            Google Drive wymaga konfiguracji OAuth: dodaj identyfikator aplikacji do
            <code> VITE_GOOGLE_CLIENT_ID</code>.
          </p>
        )}
      </article>

      {error && (
        <p className="form-message error-message" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="form-message success-message" role="status">
          {message}
        </p>
      )}

      {pending && (
        <article className="restore-preview">
          <div>
            <strong>Gotowe do przywrócenia</strong>
            <span>{pending.source}</span>
            {pending.createdAt && (
              <small>Kopia z {new Date(pending.createdAt).toLocaleString('pl-PL')}</small>
            )}
            {pending.modifiedTime && (
              <small>
                Plik zmieniony {new Date(pending.modifiedTime).toLocaleString('pl-PL')}
              </small>
            )}
            <small>{summary(pending.schedule)}</small>
          </div>
          <div className="backup-actions">
            <Button
              type="button"
              variant="primary"
              className="primary-button"
              onClick={restoreBackup}
            >
              Przywróć kopię
            </Button>
            <Button
              type="button"
              variant="quiet"
              className="text-button"
              onClick={() => setPending(null)}
            >
              Anuluj
            </Button>
          </div>
        </article>
      )}

      <p className="backup-privacy-note">
        Import zastępuje bieżący grafik dopiero po potwierdzeniu. Plik kopii zawiera nazwy
        zmian, rotacje, zakresy i ręczne oznaczenia.
      </p>
    </section>
  )
}
