import { BarChart3, CalendarDays, Settings } from 'lucide-react'
import { Icon } from '../ui/Icon'

interface Props {
  page: 'calendar' | 'reports' | 'settings'
  onNavigate: (page: 'calendar' | 'reports' | 'settings') => void
}

export function TopBar({ page, onNavigate }: Props) {
  return (
    <header className="topbar">
      <button className="mobile-brand" onClick={() => onNavigate('calendar')}>
        Shift<span>Calc</span>
      </button>
      <nav className="mobile-nav" aria-label="Nawigacja">
        <button
          className={page === 'calendar' ? 'selected' : ''}
          onClick={() => onNavigate('calendar')}
        >
          <Icon icon={CalendarDays} size={14} /> Grafik
        </button>
        <button
          className={page === 'reports' ? 'selected' : ''}
          onClick={() => onNavigate('reports')}
        >
          <Icon icon={BarChart3} size={14} /> Raporty
        </button>
        <button
          className={page === 'settings' ? 'selected' : ''}
          onClick={() => onNavigate('settings')}
        >
          <Icon icon={Settings} size={14} /> Ustawienia
        </button>
      </nav>
      <div className="top-actions">
        <span className="offline">
          <i />
          Tryb offline gotowy
        </span>
        <button
          className="icon-button"
          aria-label="Ustawienia"
          onClick={() => onNavigate('settings')}
        >
          <Icon icon={Settings} size={18} />
        </button>
        <div className="avatar small-avatar">AW</div>
      </div>
    </header>
  )
}
