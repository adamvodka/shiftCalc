import { useMemo, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { ArrowDown, ArrowUp, X } from 'lucide-react'
import { DatePicker } from '../ui/DatePicker'
import { Icon } from '../ui/Icon'
import { hasPlanConflict } from '../../features/schedule/scheduleEngine'
import type {
  Rotation,
  RotationPlan,
  RotationStep,
  ScheduleState,
} from '../../types/schedule'

interface Props {
  schedule: ScheduleState
  onChange: (schedule: ScheduleState) => void
}
interface RotationDraft {
  id?: string
  name: string
  steps: RotationStep[]
}

function localDateString() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

function shiftCycle(rotation: Rotation, schedule: ScheduleState) {
  return rotation.steps.map((step) => {
    if (step.type === 'off') {
      return { name: 'Wolne', color: undefined, kind: undefined, off: true }
    }
    const definition = schedule.shiftDefinitions.find(
      (candidate) => candidate.id === step.shiftId,
    )
    return {
      name: definition?.name ?? 'Brak zmiany',
      color: definition?.color,
      kind: definition?.kind ?? 'custom',
      off: false,
    }
  })
}

function countWorkDays(steps: RotationStep[], startDate: string, endDate: string) {
  const dateNumber = (date: string) => {
    const [year, month, day] = date.split('-').map(Number)
    return Date.UTC(year, month - 1, day) / 86_400_000
  }
  const days = dateNumber(endDate) - dateNumber(startDate) + 1
  const perCycle = steps.filter((step) => step.type === 'shift').length
  const fullCycles = Math.floor(days / steps.length)
  const remainingDays = days % steps.length
  const remainingWorkDays = steps
    .slice(0, remainingDays)
    .filter((step) => step.type === 'shift').length
  return fullCycles * perCycle + remainingWorkDays
}

function shiftCountLabel(count: number) {
  if (count === 1) return '1 służba'
  const lastTwo = count % 100
  const last = count % 10
  return `${count} ${last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14) ? 'służby' : 'służb'}`
}

export function RotationSettings({ schedule, onChange }: Props) {
  const [draft, setDraft] = useState<RotationDraft | null>(null)
  const [rotationId, setRotationId] = useState(schedule.rotations[0]?.id ?? '')
  const [startDate, setStartDate] = useState(localDateString())
  const [endDate, setEndDate] = useState(localDateString())
  const [error, setError] = useState('')
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null)
  const [editRotationId, setEditRotationId] = useState('')
  const [editStartDate, setEditStartDate] = useState('')
  const [editEndDate, setEditEndDate] = useState('')
  const selectedRotation = schedule.rotations.find(
    (rotation) => rotation.id === rotationId,
  )

  const preview = useMemo(() => {
    if (!selectedRotation || !startDate || !endDate || startDate > endDate) return null
    return countWorkDays(selectedRotation.steps, startDate, endDate)
  }, [selectedRotation, startDate, endDate])

  function saveRotation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      !draft ||
      draft.steps.length === 0 ||
      draft.steps.some(
        (step) =>
          step.type === 'shift' &&
          !schedule.shiftDefinitions.some((definition) => definition.id === step.shiftId),
      )
    ) {
      setError('Każdy krok musi wskazywać istniejącą zmianę albo dzień wolny.')
      return
    }
    const rotation: Rotation = {
      id: draft.id ?? crypto.randomUUID(),
      name: draft.name.trim(),
      steps: draft.steps,
    }
    const rotations = draft.id
      ? schedule.rotations.map((item) => (item.id === draft.id ? rotation : item))
      : [...schedule.rotations, rotation]
    onChange({ ...schedule, rotations })
    setRotationId(rotation.id)
    setDraft(null)
    setError('')
  }

  function assignRotation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedRotation || startDate > endDate) {
      setError('Sprawdź wybraną rotację i zakres dat.')
      return
    }
    const candidate = { id: crypto.randomUUID(), rotationId, startDate, endDate }
    if (hasPlanConflict(schedule.plans, candidate)) {
      setError('Ten zakres nachodzi na inną rotację. Wybierz wolny zakres dat.')
      return
    }
    onChange({
      ...schedule,
      plans: [...schedule.plans, candidate].sort((a, b) =>
        a.startDate.localeCompare(b.startDate),
      ),
    })
    setError('')
  }

  function removePlan(plan: RotationPlan) {
    if (
      !window.confirm(
        'Usunąć przypisanie rotacji? Ręczne wyjątki w tych dniach pozostaną.',
      )
    )
      return
    onChange({ ...schedule, plans: schedule.plans.filter((item) => item.id !== plan.id) })
    if (editingPlanId === plan.id) setEditingPlanId(null)
  }

  function beginEditPlan(plan: RotationPlan) {
    setEditingPlanId(plan.id)
    setEditRotationId(plan.rotationId)
    setEditStartDate(plan.startDate)
    setEditEndDate(plan.endDate)
    setError('')
  }

  function savePlanEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (
      !editingPlanId ||
      !schedule.rotations.some((rotation) => rotation.id === editRotationId) ||
      !editStartDate ||
      !editEndDate ||
      editStartDate > editEndDate
    ) {
      setError('Sprawdź wybraną rotację i zakres dat.')
      return
    }
    const candidate = {
      id: editingPlanId,
      rotationId: editRotationId,
      startDate: editStartDate,
      endDate: editEndDate,
    }
    const otherPlans = schedule.plans.filter((plan) => plan.id !== editingPlanId)
    if (hasPlanConflict(otherPlans, candidate)) {
      setError('Ten zakres nachodzi na inną rotację. Wybierz wolny zakres dat.')
      return
    }
    onChange({
      ...schedule,
      plans: [...otherPlans, candidate].sort((a, b) =>
        a.startDate.localeCompare(b.startDate),
      ),
    })
    setEditingPlanId(null)
    setError('')
  }

  function removeRotation(rotation: Rotation) {
    if (schedule.plans.some((plan) => plan.rotationId === rotation.id)) {
      setError('Usuń najpierw przypisania tej rotacji do kalendarza.')
      return
    }
    if (!window.confirm(`Usunąć rotację „${rotation.name}”?`)) return
    onChange({
      ...schedule,
      rotations: schedule.rotations.filter((item) => item.id !== rotation.id),
    })
    if (rotationId === rotation.id)
      setRotationId(schedule.rotations.find((item) => item.id !== rotation.id)?.id ?? '')
    setError('')
  }

  function updateStep(index: number, value: string) {
    if (!draft) return
    const steps = [...draft.steps]
    steps[index] = value === 'off' ? { type: 'off' } : { type: 'shift', shiftId: value }
    setDraft({ ...draft, steps })
  }

  function moveStep(index: number, direction: -1 | 1) {
    if (!draft) return
    const nextIndex = index + direction
    if (nextIndex < 0 || nextIndex >= draft.steps.length) return
    const steps = [...draft.steps]
    ;[steps[index], steps[nextIndex]] = [steps[nextIndex], steps[index]]
    setDraft({ ...draft, steps })
  }

  return (
    <section className="settings-section">
      <div className="settings-intro">
        <div>
          <h2>Rotacje</h2>
          <p>Ustal kolejność zmian i dni wolnych.</p>
        </div>
        {!draft && (
          <button
            className="primary-button"
            disabled={schedule.shiftDefinitions.length === 0}
            onClick={() =>
              setDraft({
                name: '',
                steps: [
                  { type: 'shift', shiftId: schedule.shiftDefinitions[0]?.id ?? '' },
                  {
                    type: 'shift',
                    shiftId:
                      schedule.shiftDefinitions[1]?.id ??
                      schedule.shiftDefinitions[0]?.id ??
                      '',
                  },
                  { type: 'off' },
                  { type: 'off' },
                ],
              })
            }
          >
            ＋ Nowa rotacja
          </button>
        )}
      </div>
      {error && (
        <p className="form-message error-message" role="alert">
          {error}
        </p>
      )}
      {schedule.shiftDefinitions.length === 0 && (
        <p className="empty-state">Dodaj zmianę, aby utworzyć pierwszą rotację.</p>
      )}
      <div className="rotation-list">
        {schedule.rotations.map((rotation) => (
          <article className="rotation-card" key={rotation.id}>
            <div>
              <strong>{rotation.name}</strong>
              <div className="cycle-preview">
                {shiftCycle(rotation, schedule).map((step, index) => (
                  <span
                    className={
                      step.off
                        ? 'cycle-preview-off'
                        : `cycle-preview-shift cycle-preview-${step.kind}`
                    }
                    key={`${rotation.id}-${index}`}
                    style={
                      step.color
                        ? ({ '--shift-color': step.color } as CSSProperties)
                        : undefined
                    }
                  >
                    {step.name}
                  </span>
                ))}
              </div>
            </div>
            <button
              className="text-button"
              onClick={() => {
                setDraft({ id: rotation.id, name: rotation.name, steps: rotation.steps })
                setError('')
              }}
            >
              Edytuj
            </button>
            <button
              className="text-button danger-text"
              onClick={() => removeRotation(rotation)}
            >
              Usuń
            </button>
          </article>
        ))}
      </div>
      {draft && (
        <form className="settings-form" onSubmit={saveRotation}>
          <h3>{draft.id ? 'Edytuj cykl' : 'Ułóż nowy cykl'}</h3>
          <label>
            Nazwa rotacji
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="np. Dzień / noc / dwa wolne"
              required
            />
          </label>
          <div className="cycle-editor">
            {draft.steps.map((step, index) => (
              <div className="cycle-step" key={index}>
                <span className="cycle-index">{index + 1}</span>
                <select
                  aria-label={`Krok ${index + 1}`}
                  value={step.type === 'off' ? 'off' : step.shiftId}
                  onChange={(event) => updateStep(index, event.target.value)}
                >
                  {schedule.shiftDefinitions.map((definition) => (
                    <option value={definition.id} key={definition.id}>
                      {definition.name} · {definition.startTime}–{definition.endTime}
                    </option>
                  ))}
                  <option value="off">Wolne</option>
                </select>
                <button
                  type="button"
                  className="step-arrow"
                  aria-label="Przenieś krok w górę"
                  disabled={index === 0}
                  onClick={() => moveStep(index, -1)}
                >
                  <Icon icon={ArrowUp} size={16} />
                </button>
                <button
                  type="button"
                  className="step-arrow"
                  aria-label="Przenieś krok w dół"
                  disabled={index === draft.steps.length - 1}
                  onClick={() => moveStep(index, 1)}
                >
                  <Icon icon={ArrowDown} size={16} />
                </button>
                <button
                  type="button"
                  className="step-remove"
                  aria-label="Usuń krok"
                  disabled={draft.steps.length <= 1}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      steps: draft.steps.filter((_, stepIndex) => stepIndex !== index),
                    })
                  }
                >
                  <Icon icon={X} size={16} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="secondary-button"
            onClick={() =>
              setDraft({ ...draft, steps: [...draft.steps, { type: 'off' }] })
            }
          >
            ＋ Dodaj dzień cyklu
          </button>
          <div className="dialog-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={() => setDraft(null)}
            >
              Anuluj
            </button>
            <button className="primary-button">Zapisz rotację</button>
          </div>
        </form>
      )}
      {schedule.rotations.length > 0 && (
        <form className="settings-form assign-form" onSubmit={assignRotation}>
          <h3>Przypisz do kalendarza</h3>
          <div className="assign-fields">
            <label>
              Rotacja
              <select
                value={rotationId}
                onChange={(event) => setRotationId(event.target.value)}
              >
                {schedule.rotations.map((rotation) => (
                  <option value={rotation.id} key={rotation.id}>
                    {rotation.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="assign-date-fields">
              <label>
                Pierwszy dzień cyklu
                <DatePicker
                  label="Pierwszy dzień cyklu"
                  value={startDate}
                  onChange={setStartDate}
                />
              </label>
              <label>
                Ostatni dzień cyklu
                <DatePicker
                  label="Ostatni dzień cyklu"
                  value={endDate}
                  min={startDate}
                  onChange={setEndDate}
                />
              </label>
            </div>
          </div>
          {selectedRotation && preview !== null && (
            <p className="form-hint">
              Cykl: {' '}
              {selectedRotation.steps
                .map((step) =>
                  step.type === 'off'
                    ? 'Wolne'
                    : (schedule.shiftDefinitions.find((item) => item.id === step.shiftId)
                        ?.name ?? 'Brak zmiany'),
                )
                .join(' → ')}
              {' · '}
              {shiftCountLabel(preview)} w wybranym zakresie.
            </p>
          )}
          <div className="dialog-actions">
            <button className="primary-button">Zastosuj rotację</button>
          </div>
        </form>
      )}
      {schedule.plans.length > 0 && (
        <div className="assigned-plans">
          <h3>Aktywne zakresy</h3>
          {schedule.plans.map((plan) => (
            <div className="assigned-plan" key={plan.id}>
              <div className="plan-row">
                <span>
                  <strong>
                    {schedule.rotations.find(
                      (rotation) => rotation.id === plan.rotationId,
                    )?.name ?? 'Usunięta rotacja'}
                  </strong>
                  <small>
                    {formatDate(plan.startDate)} — {formatDate(plan.endDate)}
                  </small>
                </span>
                <div className="plan-actions">
                  <button className="text-button" onClick={() => beginEditPlan(plan)}>
                    Edytuj
                  </button>
                  <button
                    className="text-button danger-text"
                    onClick={() => removePlan(plan)}
                  >
                    Usuń zakres
                  </button>
                </div>
              </div>
              {editingPlanId === plan.id && (
                <form className="plan-edit-form" onSubmit={savePlanEdit}>
                  <label>
                    Rotacja
                    <select
                      value={editRotationId}
                      onChange={(event) => setEditRotationId(event.target.value)}
                    >
                      {schedule.rotations.map((rotation) => (
                        <option value={rotation.id} key={rotation.id}>
                          {rotation.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="plan-edit-dates">
                    <label>
                      Od
                      <DatePicker
                        label="Data początku"
                        value={editStartDate}
                        onChange={setEditStartDate}
                      />
                    </label>
                    <label>
                      Do
                      <DatePicker
                        label="Data końca"
                        value={editEndDate}
                        min={editStartDate}
                        onChange={setEditEndDate}
                      />
                    </label>
                  </div>
                  <div className="plan-edit-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setEditingPlanId(null)}
                    >
                      Anuluj
                    </button>
                    <button className="primary-button">Zapisz zakres</button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
