import { BarChart3, CalendarClock, CalendarDays } from 'lucide-react'
import { Icon } from '../ui/Icon'
import { CalendarShareAction } from '../Calendar/CalendarShareAction'
import type { ScheduleState } from '../../types/schedule'

type Page = 'calendar' | 'reports' | 'settings'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
  schedule: ScheduleState
}

export function Sidebar({ page, onNavigate, schedule }: Props) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="ShiftCalc, strona główna">
        <span className="brand-icon">S</span>
        <span>
          shift<span className="brand-accent">calc</span>
        </span>
      </a>
      <div className="side-label">MENU</div>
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
      <CalendarShareAction schedule={schedule} className="desktop-share-button" />
      <div className="sidebar-bottom">
        <div className="avatar">AW</div>
        <div>
          <strong>Mój grafik</strong>
          <small>Zapisany na tym urządzeniu</small>
        </div>
      </div>
    </aside>
  )
}
