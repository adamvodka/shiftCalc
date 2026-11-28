import { useState } from 'react'
import { RotationSettings } from './RotationSettings'
import { ShiftSettings } from './ShiftSettings'
import type { ScheduleState } from '../../types/schedule'

interface Props {
  schedule: ScheduleState
  onChange: (schedule: ScheduleState) => void
}

export function SettingsPage({ schedule, onChange }: Props) {
  const [tab, setTab] = useState<'shifts' | 'rotations'>('shifts')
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
      </div>
      <div className="settings-card">
        {tab === 'shifts' ? (
          <ShiftSettings schedule={schedule} onChange={onChange} />
        ) : (
          <RotationSettings schedule={schedule} onChange={onChange} />
        )}
      </div>
      <footer className="page-footer">
        Zmiany i rotacje są zapisywane na tym urządzeniu.
      </footer>
    </>
  )
}
