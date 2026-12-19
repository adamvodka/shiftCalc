import { Moon, CalendarRange } from 'lucide-react'
import type { UserPreferences } from '../../services/storage/userPreferences'
import { Icon } from '../ui/Icon'

interface Props {
  preferences: UserPreferences
  onChange: (preferences: UserPreferences) => void
}

export function AppearanceSettings({ preferences, onChange }: Props) {
  function update(key: keyof UserPreferences, value: boolean) {
    onChange({ ...preferences, [key]: value })
  }

  return (
    <section className="settings-section appearance-settings">
      <div className="settings-intro">
        <div>
          <h2>Wygląd kalendarza</h2>
          <p>Dostosuj wygląd i widok kalendarza.</p>
        </div>
      </div>
      <label className="preference-row">
        <span className="preference-icon">
          <Icon icon={Moon} size={18} />
        </span>
        <span className="preference-copy">
          <strong id="dark-mode-label">Tryb ciemny</strong>
          <small id="dark-mode-description">Włącza ciemną kolorystykę aplikacji.</small>
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-labelledby="dark-mode-label"
          aria-describedby="dark-mode-description"
          checked={preferences.darkMode}
          onChange={(event) => update('darkMode', event.target.checked)}
        />
      </label>
      <label className="preference-row">
        <span className="preference-icon">
          <Icon icon={CalendarRange} size={18} />
        </span>
        <span className="preference-copy">
          <strong id="week-numbers-label">Numery tygodni</strong>
          <small id="week-numbers-description">Wyświetla numery tygodni w kalendarzu.</small>
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-labelledby="week-numbers-label"
          aria-describedby="week-numbers-description"
          checked={preferences.showWeekNumbers}
          onChange={(event) => update('showWeekNumbers', event.target.checked)}
        />
      </label>
    </section>
  )
}
