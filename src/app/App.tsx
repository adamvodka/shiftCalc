import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Calendar } from '../components/Calendar/Calendar'
import { ReportsPage } from '../components/Reports/ReportsPage'
import { SettingsPage } from '../components/Settings/SettingsPage'
import { Sidebar } from '../components/Navigation/Sidebar'
import { TopBar } from '../components/Navigation/TopBar'
import { ShiftEditor } from '../components/ShiftEditor/ShiftEditor'
import { CalendarAddMenu } from '../components/Calendar/CalendarAddMenu'
import {
  getLocalPolishHolidays,
  getStatutoryPolishHolidays,
  loadPolishHolidays,
  readCachedPolishHolidays,
} from '../features/holidays/polishHolidays'
import { createDemoSchedule } from '../features/schedule/demoSchedule'
import {
  resolveDay,
  resolveRange,
  setOverride,
  hasPlanConflict,
} from '../features/schedule/scheduleEngine'
import { loadSchedule, saveSchedule } from '../services/storage/scheduleStorage'
import {
  loadUserPreferences,
  saveUserPreferences,
} from '../services/storage/userPreferences'
import { createMonthlyReport } from '../features/reports/monthlyReport'
import type { ScheduleState } from '../types/schedule'
import type { UserPreferences } from '../services/storage/userPreferences'
import {
  parseCalendarShareHash,
  type SharedCalendarSnapshot,
} from '../features/sharing/calendarShare'
import { SharedCalendarPage } from '../components/Calendar/SharedCalendarPage'
import { startAutomaticSync } from '../services/sync/appSync'

type Page = 'calendar' | 'reports' | 'settings'
type PageTransition = { from: Page; direction: 'forward' | 'backward' }
type CalendarAction = 'shift' | 'rotation' | null
type ShareRoute =
  | { status: 'personal' }
  | { status: 'loading' }
  | { status: 'invalid'; message: string }
  | { status: 'shared'; snapshot: SharedCalendarSnapshot }

export function App() {
  const [route, setRoute] = useState<ShareRoute>(() =>
    window.location.hash.startsWith('#share=')
      ? { status: 'loading' }
      : { status: 'personal' },
  )

  useEffect(() => {
    let currentRequest = 0
    const loadShare = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#share=')) {
        setRoute({ status: 'personal' })
        return
      }
      if (hash.length > 100_000) {
        setRoute({ status: 'invalid', message: 'Link kalendarza jest zbyt długi.' })
        return
      }
      const requestId = ++currentRequest
      setRoute({ status: 'loading' })
      parseCalendarShareHash(hash)
        .then((snapshot) => {
          if (requestId === currentRequest && snapshot)
            setRoute({ status: 'shared', snapshot })
          else if (requestId === currentRequest)
            setRoute({
              status: 'invalid',
              message: 'Link nie zawiera podglądu kalendarza.',
            })
        })
        .catch((error: unknown) => {
          if (requestId === currentRequest) {
            setRoute({
              status: 'invalid',
              message:
                error instanceof Error ? error.message : 'Nie udało się otworzyć linku.',
            })
          }
        })
    }
    window.addEventListener('hashchange', loadShare)
    loadShare()
    return () => window.removeEventListener('hashchange', loadShare)
  }, [])

  if (route.status === 'loading') {
    return (
      <main className="shared-link-message">Otwieranie udostępnionego kalendarza…</main>
    )
  }
  if (route.status === 'invalid') {
    return (
      <main className="shared-link-message">
        <h1>Nie można otworzyć kalendarza</h1>
        <p>{route.message}</p>
        <a href={import.meta.env.BASE_URL}>Przejdź do ShiftCalc</a>
      </main>
    )
  }
  if (route.status === 'shared') return <SharedCalendarPage snapshot={route.snapshot} />
  return <PersonalApp />
}

function PersonalApp() {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [schedule, setSchedule] = useState<ScheduleState>(() =>
    loadSchedule(createDemoSchedule()),
  )
  const [preferences, setPreferences] = useState<UserPreferences>(loadUserPreferences)
  const [page, setPage] = useState<Page>('calendar')
  const [pageTransition, setPageTransition] = useState<PageTransition | null>(null)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [calendarAction, setCalendarAction] = useState<CalendarAction>(null)
  const [rotationId, setRotationId] = useState('')
  const [rotationStart, setRotationStart] = useState<string | null>(null)
  const [rotationError, setRotationError] = useState('')
  const [holidays, setHolidays] = useState(() =>
    getLocalPolishHolidays(new Date().getFullYear()),
  )
  useLayoutEffect(() => {
    const backgroundColor = preferences.darkMode ? '#171923' : '#f6f7fb'
    const rootStyle = document.documentElement.style
    const bodyStyle = document.body.style
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previousRootBackground = rootStyle.backgroundColor
    const previousRootColorScheme = rootStyle.colorScheme
    const previousBodyBackground = bodyStyle.backgroundColor
    const previousThemeColor = themeColor?.content

    rootStyle.backgroundColor = backgroundColor
    rootStyle.colorScheme = preferences.darkMode ? 'dark' : 'light'
    bodyStyle.backgroundColor = backgroundColor
    themeColor?.setAttribute('content', backgroundColor)

    return () => {
      rootStyle.backgroundColor = previousRootBackground
      rootStyle.colorScheme = previousRootColorScheme
      bodyStyle.backgroundColor = previousBodyBackground
      if (previousThemeColor !== undefined)
        themeColor?.setAttribute('content', previousThemeColor)
    }
  }, [preferences.darkMode])
  useEffect(() => saveSchedule(schedule), [schedule])
  useEffect(() => saveUserPreferences(preferences), [preferences])
  useEffect(() => startAutomaticSync(), [])
  useEffect(() => {
    if (!pageTransition) return
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0
      : 240
    const timeout = window.setTimeout(() => setPageTransition(null), duration)
    return () => window.clearTimeout(timeout)
  }, [pageTransition])
  const holidayYear = month.getFullYear()
  useEffect(() => {
    let isCurrent = true
    const cached = readCachedPolishHolidays(holidayYear)
    setHolidays(cached ?? getStatutoryPolishHolidays(holidayYear))
    loadPolishHolidays(holidayYear).then((result) => {
      if (isCurrent) setHolidays(result)
    })
    const handleSyncedData = () => {
      const cached = readCachedPolishHolidays(holidayYear)
      if (isCurrent && cached) setHolidays(cached)
    }
    window.addEventListener('shiftcalc:data-synced', handleSyncedData)
    return () => {
      isCurrent = false
      window.removeEventListener('shiftcalc:data-synced', handleSyncedData)
    }
  }, [holidayYear])
  const activeHolidays = useMemo(() => {
    const forSelectedYear = holidays.filter((holiday) =>
      holiday.date.startsWith(`${holidayYear}-`),
    )
    return forSelectedYear.length > 0
      ? forSelectedYear
      : getLocalPolishHolidays(holidayYear)
  }, [holidays, holidayYear])

  const monthShifts = useMemo(() => {
    const start = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-01`
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const end = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
    return resolveRange(schedule, start, end)
  }, [schedule, month])
  const report = useMemo(
    () =>
      createMonthlyReport(
        month.getFullYear(),
        month.getMonth(),
        monthShifts,
        activeHolidays,
      ),
    [month, monthShifts, activeHolidays],
  )
  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
  const compensatoryDaysThisMonth = schedule.compensatoryDays.filter((date) =>
    date.startsWith(monthPrefix),
  ).length
  const selectedShift = selectedDate ? resolveDay(schedule, selectedDate) : undefined
  const selectedIsCompensatoryDay = selectedDate
    ? schedule.compensatoryDays.includes(selectedDate)
    : false
  const selectedHoliday = selectedDate
    ? activeHolidays.find((holiday) => holiday.date === selectedDate)?.name
    : undefined
  const hasOverride = selectedDate
    ? schedule.overrides.some((override) => override.date === selectedDate)
    : false
  const canRestoreRotation = selectedDate
    ? schedule.plans.some(
        (plan) => plan.startDate <= selectedDate && selectedDate <= plan.endDate,
      )
    : false

  function handleCalendarDaySelect(date: string) {
    if (calendarAction === 'shift') {
      setCalendarAction(null)
      setSelectedDate(date)
      return
    }
    if (calendarAction === 'rotation') {
      if (!rotationId) {
        setRotationError('Najpierw wybierz rotację.')
        return
      }
      if (!rotationStart) {
        setRotationStart(date)
        setRotationError('Teraz kliknij ostatni dzień zakresu.')
        return
      }
      const startDate = date < rotationStart ? date : rotationStart
      const endDate = date < rotationStart ? rotationStart : date
      const candidate = { id: crypto.randomUUID(), rotationId, startDate, endDate }
      if (hasPlanConflict(schedule.plans, candidate)) {
        setRotationError('Ten zakres nachodzi na inną rotację. Wybierz inny zakres.')
        return
      }
      setSchedule((current) => ({
        ...current,
        plans: [...current.plans, candidate].sort((a, b) =>
          a.startDate.localeCompare(b.startDate),
        ),
      }))
      setCalendarAction(null)
      setRotationStart(null)
      setRotationError('')
      return
    }
    setSelectedDate(date)
  }

  function beginRotationPlacement() {
    setRotationId((current) =>
      schedule.rotations.some((rotation) => rotation.id === current)
        ? current
        : (schedule.rotations[0]?.id ?? ''),
    )
    setRotationStart(null)
    setRotationError('Wybierz rotację i zaznacz pierwszy oraz ostatni dzień zakresu.')
    setCalendarAction('rotation')
  }

  function saveOverride(
    date: string,
    shiftId: string | null,
    isCompensatoryDay: boolean,
  ) {
    setSchedule((current) => ({
      ...current,
      overrides: setOverride(current.overrides, date, shiftId),
      compensatoryDays: isCompensatoryDay
        ? [...new Set([...current.compensatoryDays, date])].sort()
        : current.compensatoryDays.filter((item) => item !== date),
    }))
    setSelectedDate(null)
  }

  function resetOverride(date: string) {
    setSchedule((current) => ({
      ...current,
      overrides: current.overrides.filter((item) => item.date !== date),
    }))
    setSelectedDate(null)
  }

  function navigateTo(nextPage: Page) {
    const pageOrder: Page[] = ['calendar', 'reports', 'settings']
    if (nextPage !== page) {
      setPageTransition({
        from: page,
        direction:
          pageOrder.indexOf(nextPage) > pageOrder.indexOf(page) ? 'forward' : 'backward',
      })
      setPage(nextPage)
    }
    setSelectedDate(null)
    setCalendarAction(null)
  }

  function renderPageContent(currentPage: Page) {
    if (currentPage === 'calendar') {
      return (
        <>
          <section className="page-heading calendar-page-heading">
            <div>
              <div className="eyebrow">TWÓJ GRAFIK</div>
              <h1>Kalendarz</h1>
              <p>Zaplanuj swój grafik służb.</p>
            </div>
            <div className="calendar-heading-actions">
              <CalendarAddMenu
                canAddRotation={schedule.rotations.length > 0}
                schedule={schedule}
                onAddShift={() => {
                  setRotationStart(null)
                  setCalendarAction('shift')
                }}
                onAddRotation={beginRotationPlacement}
              />
            </div>
          </section>
          {calendarAction && (
            <section className="calendar-action-panel" aria-live="polite">
              {calendarAction === 'shift' ? (
                <p>Wybierz dzień, który chcesz zmienić.</p>
              ) : (
                <>
                  <label>
                    Rotacja
                    <select
                      value={rotationId}
                      onChange={(event) => {
                        setRotationId(event.target.value)
                        setRotationStart(null)
                        setRotationError('Zaznacz pierwszy i ostatni dzień zakresu.')
                      }}
                    >
                      {schedule.rotations.map((rotation) => (
                        <option key={rotation.id} value={rotation.id}>
                          {rotation.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p>{rotationError}</p>
                  {rotationStart && (
                    <span className="range-selection-date">
                      Początek: {rotationStart}
                    </span>
                  )}
                </>
              )}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setCalendarAction(null)
                  setRotationStart(null)
                  setRotationError('')
                }}
              >
                Anuluj
              </button>
            </section>
          )}
          <Calendar
            month={month}
            schedule={schedule}
            holidays={activeHolidays}
            onMonthChange={setMonth}
            selectionStart={rotationStart}
            swipeDisabled={calendarAction !== null}
            showWeekNumbers={preferences.showWeekNumbers}
            onDaySelect={handleCalendarDaySelect}
          />
        </>
      )
    }
    if (currentPage === 'reports') {
      return (
        <div className="reports-scroll-area">
          <ReportsPage
            month={month}
            onMonthChange={setMonth}
            report={report}
            compensatoryDays={compensatoryDaysThisMonth}
            shifts={monthShifts}
            holidays={activeHolidays}
          />
        </div>
      )
    }
    return (
      <div className="settings-scroll-area">
        <SettingsPage schedule={schedule} onChange={setSchedule} />
      </div>
    )
  }

  return (
    <div className="app-shell" data-theme={preferences.darkMode ? 'dark' : 'light'}>
      <Sidebar page={page} schedule={schedule} onNavigate={navigateTo} />
      <main className={`main-content ${page}-open`}>
        <TopBar
          page={page}
          schedule={schedule}
          onScheduleChange={setSchedule}
          preferences={preferences}
          onPreferencesChange={setPreferences}
          onNavigate={navigateTo}
        />
        <div
          className={`page-transition-stage${pageTransition ? ' is-transitioning' : ''}`}
        >
          {pageTransition && (
            <div
              className={`page-transition-panel page-transition-exit ${pageTransition.direction}`}
              aria-hidden="true"
              ref={(element) => {
                if (element) element.inert = true
              }}
            >
              {renderPageContent(pageTransition.from)}
            </div>
          )}
          <div
            key={page}
            className={`page-transition-panel${pageTransition ? ` page-transition-enter ${pageTransition.direction}` : ''}`}
          >
            {renderPageContent(page)}
          </div>
        </div>
        {selectedDate && (
          <ShiftEditor
            date={selectedDate}
            holiday={selectedHoliday}
            shiftId={selectedShift?.shiftId ?? ''}
            isCompensatoryDay={selectedIsCompensatoryDay}
            hasOverride={hasOverride}
            canRestoreRotation={canRestoreRotation}
            definitions={schedule.shiftDefinitions}
            onSave={saveOverride}
            onReset={resetOverride}
            onClose={() => setSelectedDate(null)}
          />
        )}
      </main>
    </div>
  )
}
