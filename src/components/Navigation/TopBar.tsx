import { useCallback, useEffect, useState } from 'react'
import { BarChart3, CalendarClock, CalendarDays, Settings, X } from 'lucide-react'
import { Icon } from '../ui/Icon'
import { CalendarShareAction } from '../Calendar/CalendarShareAction'
import { AppSettingsPage } from '../Settings/AppSettingsPage'
import type { ScheduleState } from '../../types/schedule'
import type { UserPreferences } from '../../services/storage/userPreferences'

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
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsMounted, setSettingsMounted] = useState(false)
  const openMenu = useCallback(() => {
    setMenuMounted(true)
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => setMenuOpen(true)),
    )
  }, [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const openSettings = useCallback(() => {
    setSettingsMounted(true)
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => setSettingsOpen(true)),
    )
  }, [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])

  useEffect(() => {
    if (!menuMounted || menuOpen) return
    const timer = window.setTimeout(() => setMenuMounted(false), 260)
    return () => window.clearTimeout(timer)
  }, [menuMounted, menuOpen])

  useEffect(() => {
    if (!settingsMounted || settingsOpen) return
    const timer = window.setTimeout(() => setSettingsMounted(false), 260)
    return () => window.clearTimeout(timer)
  }, [settingsMounted, settingsOpen])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [closeMenu, menuOpen])

  function navigate(nextPage: Page) {
    onNavigate(nextPage)
    closeMenu()
  }

  return (
    <header className="topbar">
      <div className="mobile-page-title">
        <span className="mobile-page-title-icon">
          <Icon
            icon={page === 'calendar' ? CalendarDays : page === 'reports' ? BarChart3 : CalendarClock}
            size={19}
          />
        </span>
        <span>{page === 'calendar' ? 'Kalendarz' : page === 'reports' ? 'Raporty' : 'Zmiany'}</span>
      </div>
      <div className="mobile-menu-wrap">
        <button
          type="button"
          className={`mobile-menu-button${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => (menuOpen ? closeMenu() : openMenu())}
        >
          <span className="burger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        {menuMounted && (
          <div
            className={`mobile-drawer-backdrop${menuOpen ? ' is-open' : ''}`}
            onClick={closeMenu}
          >
            <aside
              className="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu aplikacji"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mobile-drawer-heading">
                <strong className="mobile-drawer-brand">
                  <span className="mobile-brand-icon">
                    <Icon icon={CalendarDays} size={26} />
                  </span>
                  <span className="mobile-drawer-brand-name">
                    Shift<span>Calc</span>
                  </span>
                </strong>
                <button
                  type="button"
                  className="mobile-drawer-close"
                  aria-label="Zamknij menu"
                  onClick={closeMenu}
                >
                  <Icon icon={X} size={18} />
                </button>
              </div>
              <nav className="mobile-drawer-navigation" aria-label="Nawigacja">
                <button
                  type="button"
                  className={page === 'calendar' ? 'selected' : ''}
                  onClick={() => navigate('calendar')}
                >
                  <Icon icon={CalendarDays} size={18} /> Kalendarz
                </button>
                <button
                  type="button"
                  className={page === 'reports' ? 'selected' : ''}
                  onClick={() => navigate('reports')}
                >
                  <Icon icon={BarChart3} size={18} /> Raporty
                </button>
                <button
                  type="button"
                  className={page === 'settings' ? 'selected' : ''}
                  onClick={() => navigate('settings')}
                >
                  <Icon icon={CalendarClock} size={18} /> Zmiany
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu()
                    window.setTimeout(openSettings, 260)
                  }}
                >
                  <Icon icon={Settings} size={18} /> Ustawienia
                </button>
                <CalendarShareAction
                  schedule={schedule}
                  className="drawer-share-button"
                />
              </nav>
              <div className="mobile-menu-profile">
                <div className="avatar">AW</div>
                <div>
                  <strong>Mój grafik</strong>
                  <small>Zapisany na tym urządzeniu</small>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
      <div className="top-actions">
        <span className="offline">
          <i />
          Grafik zapisany lokalnie
        </span>
        <button
          className="icon-button"
          aria-label="Ustawienia aplikacji"
          onClick={openSettings}
        >
          <Icon icon={Settings} size={18} />
        </button>
        <div className="avatar small-avatar desktop-avatar">AW</div>
      </div>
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
    </header>
  )
}
