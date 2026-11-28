import { useState } from 'react'
import { RotationSettings } from './RotationSettings'
import { ShiftSettings } from './ShiftSettings'
import { BackupSettings } from './BackupSettings'
import type { ScheduleState } from '../../types/schedule'

interface Props {
  schedule: ScheduleState
  onChange: (schedule: ScheduleState) => void
}

export function SettingsPage({ schedule, onChange }: Props) {
  const [tab, setTab] = useState<'shifts' | 'rotations' | 'data'>('shifts')
  return (
    <>
      <section className="page-heading settings-heading">
        <div>
          <div className="eyebrow">PERSONALIZACJA</div>
          <h1>Ustawienia grafiku</h1>
          <p>Dopasuj zmiany i rotacje do swojego systemu pracy.</p>
        </div>
      </section>
      <div className="settings-tabs" role="tablist" aria-label="Ustawienia grafiku">
        <button
          role="tab"
          aria-selected={tab === 'shifts'}
          className={tab === 'shifts' ? 'selected' : ''}
          onClick={() => setTab('shifts')}
        >
          Zmiany
        </button>
        <button
          role="tab"
          aria-selected={tab === 'rotations'}
          className={tab === 'rotations' ? 'selected' : ''}
          onClick={() => setTab('rotations')}
        >
          Rotacje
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
        {tab === 'data' ? (
          <BackupSettings schedule={schedule} onChange={onChange} />
        ) : tab === 'shifts' ? (
          <ShiftSettings schedule={schedule} onChange={onChange} />
        ) : (
          <RotationSettings schedule={schedule} onChange={onChange} />
        )}
      </div>
      <footer className="page-footer">
        {tab === 'data'
          ? 'Kopie są tworzone tylko na Twoje żądanie.'
          : 'Zmiany i rotacje są zapisywane na tym urządzeniu.'}
      </footer>
    </>
  )
}
