import { BarChart3, CalendarClock, CalendarDays, MoreHorizontal } from 'lucide-react'
import { Icon } from '../ui/Icon'

type Page = 'calendar' | 'reports' | 'settings' | 'app-settings'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
}

export function Sidebar({ page, onNavigate }: Props) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="ShiftCalc, strona główna">
        <span className="brand-icon">S</span>
        <span>
          shift<span className="brand-accent">calc</span>
        </span>
      </a>
      <div className="side-label">PRZESTRZEŃ</div>
      <button
        className={`nav-item${page === 'calendar' ? ' active' : ''}`}
        onClick={() => onNavigate('calendar')}
      >
        <span className="nav-icon">
          <Icon icon={CalendarDays} size={18} />
        </span>
        Kalendarz
      </button>
      <button
        className={`nav-item${page === 'reports' ? ' active' : ''}`}
        onClick={() => onNavigate('reports')}
      >
        <span className="nav-icon">
          <Icon icon={BarChart3} size={18} />
        </span>
        Raporty
      </button>
      <button
        className={`nav-item${page === 'settings' ? ' active' : ''}`}
        onClick={() => onNavigate('settings')}
      >
        <span className="nav-icon">
          <Icon icon={CalendarClock} size={18} />
        </span>
        Zmiany
      </button>
      <div className="sidebar-bottom">
        <div className="avatar">AW</div>
        <div>
          <strong>Moje konto</strong>
          <small>Dane zapisane lokalnie</small>
        </div>
        <span className="more">
          <Icon icon={MoreHorizontal} size={18} />
        </span>
      </div>
    </aside>
  )
}
