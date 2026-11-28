import { useEffect, useMemo, useState } from 'react'
import { Calendar } from '../components/Calendar/Calendar'
import { MonthlySummary } from '../components/MonthlySummary/MonthlySummary'
import { ReportsPage } from '../components/Reports/ReportsPage'
import { SettingsPage } from '../components/Settings/SettingsPage'
import { Sidebar } from '../components/Navigation/Sidebar'
import { TopBar } from '../components/Navigation/TopBar'
import { ShiftEditor } from '../components/ShiftEditor/ShiftEditor'
import {
  getStatutoryPolishHolidays,
  loadPolishHolidays,
} from '../features/holidays/polishHolidays'
import { createDemoSchedule } from '../features/schedule/demoSchedule'
import {
  resolveDay,
  resolveRange,
  setOverride,
  summarizeMonth,
} from '../features/schedule/scheduleEngine'
import { loadSchedule, saveSchedule } from '../services/storage/scheduleStorage'
import { createMonthlyReport } from '../features/reports/monthlyReport'
import type { ScheduleState } from '../types/schedule'

type Page = 'calendar' | 'reports' | 'settings'

function localDateString() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
}

export function App() {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [schedule, setSchedule] = useState<ScheduleState>(() =>
    loadSchedule(createDemoSchedule()),
  )
  const [page, setPage] = useState<Page>('calendar')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [holidays, setHolidays] = useState(() =>
    getStatutoryPolishHolidays(new Date().getFullYear()),
  )
  useEffect(() => saveSchedule(schedule), [schedule])
  const holidayYear = month.getFullYear()
  useEffect(() => {
    let isCurrent = true
    loadPolishHolidays(holidayYear).then((result) => {
      if (isCurrent) setHolidays(result)
    })
    return () => {
      isCurrent = false
    }
  }, [holidayYear])
  const activeHolidays = useMemo(() => {
    const forSelectedYear = holidays.filter((holiday) =>
      holiday.date.startsWith(`${holidayYear}-`),
    )
    return forSelectedYear.length > 0
      ? forSelectedYear
      : getStatutoryPolishHolidays(holidayYear)
  }, [holidays, holidayYear])

  const monthShifts = useMemo(() => {
    const start = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-01`
    const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const end = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
    return resolveRange(schedule, start, end)
  }, [schedule, month])
  const summary = useMemo(() => {
    const monthKey = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
    return summarizeMonth(monthShifts, monthKey)
  }, [month, monthShifts])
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
  const selectedShift = selectedDate ? resolveDay(schedule, selectedDate) : undefined
  const hasOverride = selectedDate
    ? schedule.overrides.some((override) => override.date === selectedDate)
    : false
  const canRestoreRotation = selectedDate
    ? schedule.plans.some(
        (plan) => plan.startDate <= selectedDate && selectedDate <= plan.endDate,
      )
    : false

  function saveOverride(date: string, shiftId: string | null) {
    setSchedule((current) => ({
      ...current,
      overrides: setOverride(current.overrides, date, shiftId),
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

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        onNavigate={(nextPage) => {
          setPage(nextPage)
          setSelectedDate(null)
        }}
      />
      <main className="main-content">
        <TopBar
          page={page}
          onNavigate={(nextPage) => {
            setPage(nextPage)
            setSelectedDate(null)
          }}
        />
        {page === 'calendar' ? (
          <>
            <section className="page-heading">
              <div>
                <div className="eyebrow">TWÓJ GRAFIK</div>
                <h1>Kalendarz</h1>
                <p>Planuj służby i miej wszystko pod kontrolą.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => {
                  const today = localDateString()
                  const [year, monthIndex] = today.split('-').map(Number)
                  setMonth(new Date(year, monthIndex - 1, 1))
                  setSelectedDate(today)
                }}
              >
                <span>＋</span> Dodaj zmianę
              </button>
            </section>
            <Calendar
              month={month}
              schedule={schedule}
              holidays={activeHolidays}
              onMonthChange={setMonth}
              onDaySelect={setSelectedDate}
            />
            <MonthlySummary hours={summary.hours} shiftCount={summary.shiftCount} />
            <footer className="page-footer">
              ShiftCalc <span>·</span> Prosty porządek w grafiku
            </footer>
          </>
        ) : page === 'reports' ? (
          <ReportsPage
            month={month}
            onMonthChange={setMonth}
            report={report}
            shifts={monthShifts}
            holidays={activeHolidays}
          />
        ) : (
          <SettingsPage schedule={schedule} onChange={setSchedule} />
        )}
        {selectedDate && (
          <ShiftEditor
            date={selectedDate}
            shiftId={selectedShift?.shiftId ?? ''}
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
