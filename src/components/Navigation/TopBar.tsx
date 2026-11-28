export function TopBar() {
  return (
    <header className="topbar">
      <button className="mobile-brand">
        Shift<span>Calc</span>
      </button>
      <div className="top-actions">
        <span className="offline">
          <i />
          Tryb offline gotowy
        </span>
        <button className="icon-button" aria-label="Ustawienia">
          ⚙
        </button>
        <div className="avatar small-avatar">AW</div>
      </div>
    </header>
  )
}
