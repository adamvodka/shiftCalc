import { useState } from 'react'
import { AppearanceSettings } from './AppearanceSettings'
import { BackupSettings } from './BackupSettings'
import type { ScheduleState } from '../../types/schedule'
import type { UserPreferences } from '../../services/storage/userPreferences'

interface Props {
  schedule: ScheduleState
  onScheduleChange: (schedule: ScheduleState) => void
  preferences: UserPreferences
  onPreferencesChange: (preferences: UserPreferences) => void
}

export function AppSettingsPage({
  schedule,
  onScheduleChange,
  preferences,
  onPreferencesChange,
}: Props) {
  const [tab, setTab] = useState<'appearance' | 'data'>('appearance')

  return (
    <>
      <section className="page-heading settings-heading">
        <div>
          <div className="eyebrow">APLIKACJA</div>
          <h1>Ustawienia</h1>
          <p>Wygląd aplikacji oraz kopie zapasowe danych.</p>
        </div>
      </section>
      <div className="settings-tabs" role="tablist" aria-label="Ustawienia aplikacji">
        <button
          role="tab"
          aria-selected={tab === 'appearance'}
          className={tab === 'appearance' ? 'selected' : ''}
          onClick={() => setTab('appearance')}
        >
          Wygląd
        </button>
        <button
          role="tab"
          aria-selected={tab === 'data'}
          className={tab === 'data' ? 'selected' : ''}
          onClick={() => setTab('data')}
        >
          Dane i kopie
        </button>
      </div>
      <div className="settings-card">
        {tab === 'appearance' ? (
          <AppearanceSettings preferences={preferences} onChange={onPreferencesChange} />
        ) : (
          <BackupSettings schedule={schedule} onChange={onScheduleChange} />
        )}
      </div>
      <footer className="page-footer">
        {tab === 'appearance'
          ? 'Preferencje widoku zapisują się na tym urządzeniu.'
          : 'Kopie są tworzone tylko na Twoje żądanie.'}
      </footer>
    </>
  )
}
