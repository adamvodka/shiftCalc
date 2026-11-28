interface Props {
  page: 'calendar' | 'settings'
  onNavigate: (page: 'calendar' | 'settings') => void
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
          Grafik
        </button>
        <button
          className={page === 'settings' ? 'selected' : ''}
          onClick={() => onNavigate('settings')}
        >
          Ustawienia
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
          ⚙
        </button>
        <div className="avatar small-avatar">AW</div>
      </div>
    </header>
  )
}
