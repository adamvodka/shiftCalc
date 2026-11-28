import { useEffect, useRef, useState } from 'react'
import { BarChart3, CalendarClock, CalendarDays, Settings } from 'lucide-react'
import { Icon } from '../ui/Icon'

type Page = 'calendar' | 'reports' | 'settings' | 'app-settings'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
}

export function TopBar({ page, onNavigate }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  function navigate(nextPage: Page) {
    onNavigate(nextPage)
    setMenuOpen(false)
  }

  return (
    <header className="topbar">
      <button
        type="button"
        className="mobile-brand"
        aria-label="ShiftCalc — przejdź do kalendarza"
        onClick={() => navigate('calendar')}
      >
        <span className="mobile-brand-icon">
          <Icon icon={CalendarDays} size={17} />
        </span>
        Shift<span>Calc</span>
      </button>
      <div className="mobile-menu-wrap" ref={menuRef}>
        <button
          type="button"
          className={`mobile-menu-button${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? 'Zamknij menu' : 'Otwórz menu'}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span className="burger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        {menuOpen && (
          <nav className="mobile-menu" aria-label="Menu aplikacji" role="menu">
            <button
              type="button"
              role="menuitem"
              className={page === 'reports' ? 'selected' : ''}
              onClick={() => navigate('reports')}
            >
              <Icon icon={BarChart3} size={17} /> Raporty
            </button>
            <button
              type="button"
              role="menuitem"
              className={page === 'settings' ? 'selected' : ''}
              onClick={() => navigate('settings')}
            >
              <Icon icon={CalendarClock} size={17} /> Zmiany
            </button>
            <button
              type="button"
              role="menuitem"
              className={page === 'app-settings' ? 'selected' : ''}
              onClick={() => navigate('app-settings')}
            >
              <Icon icon={Settings} size={17} /> Ustawienia
            </button>
            <div className="mobile-menu-profile">
              <div className="avatar">AW</div>
              <div>
                <strong>Moje konto</strong>
                <small>Dane zapisane lokalnie</small>
              </div>
            </div>
          </nav>
        )}
      </div>
      <div className="top-actions">
        <span className="offline">
          <i />
          Tryb offline gotowy
        </span>
        <button
          className="icon-button"
          aria-label="Ustawienia"
          onClick={() => navigate('app-settings')}
        >
          <Icon icon={Settings} size={18} />
        </button>
        <div className="avatar small-avatar desktop-avatar">AW</div>
      </div>
    </header>
  )
}
