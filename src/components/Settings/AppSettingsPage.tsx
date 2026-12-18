import { useEffect, useState } from 'react'
import { RefreshCw, X } from 'lucide-react'
import { AppearanceSettings } from './AppearanceSettings'
import { BackupSettings } from './BackupSettings'
import { CalendarShareAction } from '../Calendar/CalendarShareAction'
import { Icon } from '../ui/Icon'
import type { ScheduleState } from '../../types/schedule'
import type { UserPreferences } from '../../services/storage/userPreferences'
import {
  getSyncSnapshot,
  subscribeSync,
  syncAppData,
  type SyncSnapshot,
} from '../../services/sync/appSync'

interface Props {
  schedule: ScheduleState
  onScheduleChange: (schedule: ScheduleState) => void
  preferences: UserPreferences
  onPreferencesChange: (preferences: UserPreferences) => void
  onClose: () => void
  isOpen: boolean
}

export function AppSettingsPage({
  schedule,
  onScheduleChange,
  preferences,
  onPreferencesChange,
  onClose,
  isOpen,
}: Props) {
  const [tab, setTab] = useState<'appearance' | 'data'>('appearance')
  const [sync, setSync] = useState<SyncSnapshot>(getSyncSnapshot)
  useEffect(() => subscribeSync(setSync), [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [onClose])

  return (
    <div className={`app-settings-backdrop${isOpen ? ' is-open' : ''}`} onClick={onClose}>
      <aside
        className="app-settings-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="app-settings-drawer-header">
          <div>
            <div className="eyebrow">APLIKACJA</div>
            <h2 id="app-settings-title">Ustawienia</h2>
          </div>
          <button
            type="button"
            className="mobile-drawer-close"
            aria-label="Zamknij ustawienia"
            onClick={onClose}
          >
            <Icon icon={X} size={18} />
          </button>
        </header>
        <div className="settings-tabs" role="tablist" aria-label="Ustawienia aplikacji">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'appearance'}
            className={tab === 'appearance' ? 'selected' : ''}
            onClick={() => setTab('appearance')}
          >
            Wygląd
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'data'}
            className={tab === 'data' ? 'selected' : ''}
            onClick={() => setTab('data')}
          >
            Dane i kopie
          </button>
        </div>
        <div className="app-settings-drawer-content">
          {tab === 'appearance' ? (
            <AppearanceSettings
              preferences={preferences}
              onChange={onPreferencesChange}
            />
          ) : (
            <>
              <BackupSettings schedule={schedule} onChange={onScheduleChange} />
              <section className="sync-settings-card" aria-label="Synchronizacja danych">
                <div>
                  <h3>Synchronizacja</h3>
                  <p>
                    {navigator.onLine
                      ? sync.status === 'error'
                        ? sync.message
                        : sync.lastSuccess
                          ? `Ostatnia synchronizacja: ${new Date(sync.lastSuccess).toLocaleString('pl-PL')}`
                          : 'Dane zapisane lokalnie'
                      : 'Tryb offline'}
                  </p>
                </div>
                <button
                  type="button"
                  className="sync-button"
                  disabled={sync.status === 'syncing'}
                  onClick={() => void syncAppData()}
                >
                  <RefreshCw
                    className={sync.status === 'syncing' ? 'spinning' : ''}
                    size={15}
                  />
                  <span>
                    {sync.status === 'syncing' ? 'Synchronizowanie' : 'Synchronizuj dane'}
                  </span>
                </button>
              </section>
            </>
          )}
        </div>
        <footer className="app-settings-drawer-footer">
          <CalendarShareAction
            schedule={schedule}
            className="mobile-settings-share-action"
          />
          <span>
            {tab === 'appearance'
              ? 'Ustawienia wyglądu są zapisane lokalnie.'
              : 'Kopie tworzysz na własne żądanie.'}
          </span>
        </footer>
      </aside>
    </div>
  )
}
