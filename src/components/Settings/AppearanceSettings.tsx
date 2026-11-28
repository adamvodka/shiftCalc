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
          <p>
            Dostosuj widok do swoich preferencji. Zmiany zapisują się na tym urządzeniu.
          </p>
        </div>
      </div>
      <label className="preference-row">
        <span className="preference-icon">
          <Icon icon={Moon} size={18} />
        </span>
        <span className="preference-copy">
          <strong>Tryb ciemny</strong>
          <small>Przyciemnia kalendarz, raporty i ustawienia.</small>
        </span>
        <input
          type="checkbox"
          checked={preferences.darkMode}
          onChange={(event) => update('darkMode', event.target.checked)}
        />
      </label>
      <label className="preference-row">
        <span className="preference-icon">
          <Icon icon={CalendarRange} size={18} />
        </span>
        <span className="preference-copy">
          <strong>Numery tygodni</strong>
          <small>Pokazuje numer tygodnia ISO przy każdym wierszu kalendarza.</small>
        </span>
        <input
          type="checkbox"
          checked={preferences.showWeekNumbers}
          onChange={(event) => update('showWeekNumbers', event.target.checked)}
        />
      </label>
    </section>
  )
}
