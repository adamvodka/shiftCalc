export function Sidebar() {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="ShiftCalc, strona główna">
        <span className="brand-icon">S</span>
        <span>
          shift<span className="brand-accent">calc</span>
        </span>
      </a>
      <div className="side-label">PRZESTRZEŃ</div>
      <button className="nav-item active">
        <span className="nav-icon">▦</span>Kalendarz
      </button>
      <button className="nav-item">
        <span className="nav-icon">▤</span>Raporty <span className="soon">wkrótce</span>
      </button>
      <div className="sidebar-bottom">
        <div className="avatar">AW</div>
        <div>
          <strong>Moje konto</strong>
          <small>Dane zapisane lokalnie</small>
        </div>
        <span className="more">•••</span>
      </div>
    </aside>
  )
}
