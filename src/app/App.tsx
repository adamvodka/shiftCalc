import { useEffect, useMemo, useState } from 'react'
import { Calendar } from '../components/Calendar/Calendar'
import { MonthlySummary } from '../components/MonthlySummary/MonthlySummary'
import { Sidebar } from '../components/Navigation/Sidebar'
import { TopBar } from '../components/Navigation/TopBar'
import { ShiftEditor } from '../components/ShiftEditor/ShiftEditor'
import { demoHolidays } from '../features/holidays/polishHolidays'
import { demoShifts } from '../features/schedule/demoSchedule'
import { summarizeMonth } from '../features/schedule/shiftCalculations'
import { loadSchedule, saveSchedule } from '../services/storage/scheduleStorage'
import type { Shift } from '../types/schedule'

export function App() {
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [shifts, setShifts] = useState<Shift[]>(() => loadSchedule(demoShifts))
  useEffect(() => saveSchedule(shifts), [shifts])
  const summary = useMemo(
    () =>
      summarizeMonth(
        shifts,
        `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`,
      ),
    [shifts, month],
  )
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <TopBar />
        <section className="page-heading">
          <div>
            <div className="eyebrow">TWÓJ GRAFIK</div>
            <h1>Kalendarz</h1>
            <p>Planuj służby i miej wszystko pod kontrolą.</p>
          </div>
          <ShiftEditor onSave={(shift) => setShifts((current) => [...current, shift])} />
        </section>
        <Calendar
          month={month}
          shifts={shifts}
          holidays={demoHolidays}
          onMonthChange={setMonth}
        />
        <MonthlySummary hours={summary.hours} shiftCount={summary.shiftCount} />
        <footer className="page-footer">
          ShiftCalc <span>·</span> Prosty porządek w grafiku
        </footer>
      </main>
    </div>
  )
}
