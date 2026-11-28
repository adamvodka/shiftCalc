import type { MonthlyReport } from '../../features/reports/monthlyReport'
import { getShiftDurationHours } from '../../features/schedule/scheduleEngine'
import type { Holiday, ScheduledShift } from '../../types/schedule'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { CalendarPicker } from '../Calendar/CalendarPicker'

interface Props {
  month: Date
  onMonthChange: (month: Date) => void
  report: MonthlyReport
  compensatoryDays: number
  shifts: ScheduledShift[]
  holidays: Holiday[]
}

const monthNames = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(new Date(2020, index, 1)),
)

export function ReportsPage({
  month,
  onMonthChange,
  report,
  compensatoryDays,
  shifts,
  holidays,
}: Props) {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 51 }, (_, index) => currentYear - 20 + index)
  const shiftsByDate = new Map(shifts.map((shift) => [shift.date, shift]))
  const holidayWorkDays = holidays
    .filter((holiday) =>
      holiday.date.startsWith(
        `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`,
      ),
    )
    .map((holiday) => ({ holiday, shift: shiftsByDate.get(holiday.date) }))
    .filter((entry) => entry.shift)

  return (
    <>
      <section className="page-heading">
        <div>
          <div className="eyebrow">PODSUMOWANIE GRAFIKU</div>
          <h1>Raporty</h1>
          <p>Planowane godziny i służby w wybranym miesiącu.</p>
        </div>
      </section>
      <section className="report-card">
        <div className="report-toolbar">
          <div className="report-period">
            <Button
              variant="icon"
              className="arrow"
              aria-label="Poprzedni miesiąc"
              onClick={() =>
                onMonthChange(new Date(month.getFullYear(), month.getMonth() - 1, 1))
              }
            >
              <Icon icon={ChevronLeft} size={18} />
            </Button>
            <CalendarPicker
              label="Miesiąc raportu"
              value={month.getMonth()}
              options={monthNames.map((label, value) => ({ label, value }))}
              onChange={(value) => onMonthChange(new Date(month.getFullYear(), value, 1))}
            />
            <CalendarPicker
              label="Rok raportu"
              className="year-select"
              value={month.getFullYear()}
              options={years.map((year) => ({ label: String(year), value: year }))}
              onChange={(value) => onMonthChange(new Date(value, month.getMonth(), 1))}
            />
            <Button
              variant="icon"
              className="arrow"
              aria-label="Następny miesiąc"
              onClick={() =>
                onMonthChange(new Date(month.getFullYear(), month.getMonth() + 1, 1))
              }
            >
              <Icon icon={ChevronRight} size={18} />
            </Button>
          </div>
          <span className="report-basis">Pełny etat · okres 1. do końca miesiąca</span>
        </div>
        <div className="report-metrics">
          <article className="report-metric primary-metric">
            <span>Godziny w grafiku</span>
            <strong>{report.plannedHours} h</strong>
            <small>{report.shiftCount} zaplanowanych służb</small>
          </article>
          <article className="report-metric">
            <span>Wymiar miesiąca</span>
            <strong>{report.normHours} h</strong>
            <small>pełny etat · 8 h/dzień</small>
          </article>
          <article
            className={`report-metric ${report.plannedDifference > 0 ? 'positive-metric' : report.plannedDifference < 0 ? 'negative-metric' : ''}`}
          >
            <span>Nadwyżka planu</span>
            <strong>
              {report.plannedDifference > 0 ? '+' : ''}
              {report.plannedDifference} h
            </strong>
            <small>plan minus wymiar</small>
          </article>
          <article className="report-metric compensatory-metric">
            <span>Wysadki</span>
            <strong>
              {compensatoryDays} {compensatoryDays === 1 ? 'dzień' : 'dni'}
            </strong>
            <small>oznaczone w tym miesiącu · bez wpływu na godziny</small>
          </article>
        </div>
        <p className="report-note">
          To porównanie planu z miesięcznym wymiarem czasu pracy, nie ewidencja
          rzeczywiście przepracowanych godzin ani rozliczenie wynagrodzenia.
        </p>
      </section>
      <section className="report-secondary-grid">
        <article className="report-card breakdown-card">
          <h2>Podział służb</h2>
          {report.shiftBreakdown.length === 0 ? (
            <p className="empty-state">W tym miesiącu nie ma zaplanowanych służb.</p>
          ) : (
            <div className="report-table">
              <div className="report-table-row report-table-head">
                <span>Rodzaj zmiany</span>
                <span>Służby</span>
                <span>Godziny</span>
              </div>
              {report.shiftBreakdown.map((shift) => (
                <div className="report-table-row" key={shift.shiftId}>
                  <span>{shift.name}</span>
                  <span>{shift.count}</span>
                  <strong>{shift.hours} h</strong>
                </div>
              ))}
              <div className="report-table-row report-table-total">
                <span>Razem</span>
                <strong>{report.shiftCount}</strong>
                <strong>{report.plannedHours} h</strong>
              </div>
            </div>
          )}
        </article>
        <article className="report-card breakdown-card">
          <h2>Weekend i święta</h2>
          <div className="special-hours">
            <span>Zmiany rozpoczęte w weekend</span>
            <strong>
              {report.weekendShiftCount} · {report.weekendHours} h
            </strong>
          </div>
          <div className="special-hours">
            <span>Zmiany rozpoczęte w święto</span>
            <strong>
              {report.holidayShiftCount} · {report.holidayHours} h
            </strong>
          </div>
          <p className="report-note compact-note">
            Cała zmiana jest przypisana do dnia, w którym się rozpoczyna. Nocna zmiana
            rozpoczęta w święto liczy pełne 12 godzin jako świąteczna.
          </p>
        </article>
      </section>
      {holidayWorkDays.length > 0 && (
        <section className="report-card holiday-report-card">
          <h2>Służby w święta</h2>
          {holidayWorkDays.map(
            ({ holiday, shift }) =>
              shift && (
                <div className="holiday-report-row" key={holiday.date}>
                  <span className="holiday-report-date">{holiday.date}</span>
                  <span>{holiday.name}</span>
                  <strong>
                    {shift.name} · {shift.startTime}–{shift.endTime} ·{' '}
                    {getShiftDurationHours(shift)} h
                  </strong>
                </div>
              ),
          )}
        </section>
      )}
      <footer className="page-footer">
        Norma wyliczona dla pełnego etatu i miesięcznego okresu rozliczeniowego.
      </footer>
    </>
  )
}
