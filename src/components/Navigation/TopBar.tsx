import { useCallback, useEffect, useRef, useState } from 'react'
import { BarChart3, CalendarClock, CalendarDays, Settings } from 'lucide-react'
import { Icon } from '../ui/Icon'
import { AppSettingsPage } from '../Settings/AppSettingsPage'
import type { ScheduleState } from '../../types/schedule'
import type { UserPreferences } from '../../services/storage/userPreferences'
import {
  getSyncSnapshot,
  subscribeSync,
  type SyncSnapshot,
} from '../../services/sync/appSync'

type Page = 'calendar' | 'reports' | 'settings'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
  schedule: ScheduleState
  onScheduleChange: (schedule: ScheduleState) => void
  preferences: UserPreferences
  onPreferencesChange: (preferences: UserPreferences) => void
}

export function TopBar({
  page,
  onNavigate,
  schedule,
  onScheduleChange,
  preferences,
  onPreferencesChange,
}: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsMounted, setSettingsMounted] = useState(false)
  const settingsWasOpened = useRef(false)
  const [sync, setSync] = useState<SyncSnapshot>(getSyncSnapshot)
  const [appUpdate, setAppUpdate] = useState<(() => Promise<void>) | null>(null)
  useEffect(() => subscribeSync(setSync), [])
  useEffect(() => {
    const handleUpdate = (event: Event) => {
      const update = (event as CustomEvent<{ update: () => Promise<void> }>).detail
        ?.update
      if (update) setAppUpdate(() => update)
    }
    window.addEventListener('shiftcalc:app-update', handleUpdate)
    return () => window.removeEventListener('shiftcalc:app-update', handleUpdate)
  }, [])
  const openSettings = useCallback(() => {
    setSettingsMounted(true)
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        settingsWasOpened.current = true
        setSettingsOpen(true)
      }),
    )
  }, [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const toggleSettings = useCallback(() => {
    if (settingsOpen) closeSettings()
    else openSettings()
  }, [closeSettings, openSettings, settingsOpen])

  useEffect(() => {
    if (!settingsMounted || settingsOpen || !settingsWasOpened.current) return
    const timer = window.setTimeout(() => {
      settingsWasOpened.current = false
      setSettingsMounted(false)
    }, 320)
    return () => window.clearTimeout(timer)
  }, [settingsMounted, settingsOpen])

  return (
    <>
      <header className="topbar">
        <div className="mobile-page-title">
          <span className="mobile-page-title-icon">
            <Icon
              icon={
                page === 'calendar'
                  ? CalendarDays
                  : page === 'reports'
                    ? BarChart3
                    : CalendarClock
              }
              size={19}
            />
          </span>
          <span>
            {page === 'calendar'
              ? 'Kalendarz'
              : page === 'reports'
                ? 'Raporty'
                : 'Zmiany'}
          </span>
        </div>
        <div className="top-actions">
          {appUpdate && (
            <button
              type="button"
              className="app-update-button"
              onClick={() => void appUpdate()}
            >
              Zastosuj aktualizację
            </button>
          )}
          <span className={`offline ${sync.status}`}>
            <i />
            {navigator.onLine
              ? sync.status === 'error'
                ? sync.message
                : sync.lastSuccess
                  ? `Ostatnia synchronizacja: ${new Date(sync.lastSuccess).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}`
                  : 'Dane zapisane lokalnie'
              : 'Tryb offline'}
          </span>
          <button
            className="icon-button"
            aria-label="Ustawienia aplikacji"
            onClick={openSettings}
          >
            <Icon icon={Settings} size={18} />
          </button>
        </div>
      </header>
      <nav
        className={`mobile-bottom-nav${settingsOpen ? ' settings-open' : ''}`}
        aria-label="Nawigacja główna"
      >
        <button
          type="button"
          className={page === 'calendar' ? 'active' : ''}
          aria-current={page === 'calendar' ? 'page' : undefined}
          disabled={settingsOpen}
          onClick={() => onNavigate('calendar')}
        >
          <Icon icon={CalendarDays} size={20} />
          <span>Kalendarz</span>
        </button>
        <button
          type="button"
          className={page === 'reports' ? 'active' : ''}
          aria-current={page === 'reports' ? 'page' : undefined}
          disabled={settingsOpen}
          onClick={() => onNavigate('reports')}
        >
          <Icon icon={BarChart3} size={20} />
          <span>Raporty</span>
        </button>
        <button
          type="button"
          className={page === 'settings' ? 'active' : ''}
          aria-current={page === 'settings' ? 'page' : undefined}
          disabled={settingsOpen}
          onClick={() => onNavigate('settings')}
        >
          <Icon icon={CalendarClock} size={20} />
          <span>Zmiany</span>
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={settingsOpen}
          onClick={toggleSettings}
        >
          <Icon icon={Settings} size={20} />
          <span>Ustawienia</span>
        </button>
      </nav>
      {settingsMounted && (
        <AppSettingsPage
          schedule={schedule}
          onScheduleChange={onScheduleChange}
          preferences={preferences}
          onPreferencesChange={onPreferencesChange}
          onClose={closeSettings}
          isOpen={settingsOpen}
        />
      )}
    </>
  )
}
