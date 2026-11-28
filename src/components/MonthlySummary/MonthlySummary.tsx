interface Props {
  hours: number
  shiftCount: number
}

export function MonthlySummary({ hours, shiftCount }: Props) {
  return (
    <section className="summary-row">
      <article className="summary-card">
        <div className="summary-icon violet">◷</div>
        <div>
          <span>Zaplanowane godziny</span>
          <strong>{hours} h</strong>
        </div>
        <span className="summary-caption">w tym miesiącu</span>
      </article>
      <article className="summary-card">
        <div className="summary-icon blue">▦</div>
        <div>
          <span>Liczba służb</span>
          <strong>{shiftCount}</strong>
        </div>
        <span className="summary-caption">w tym miesiącu</span>
      </article>
      <article className="summary-card next-duty">
        <div className="summary-icon mint">↗</div>
        <div>
          <span>Następna służba</span>
          <strong>Według grafiku</strong>
        </div>
        <span className="summary-caption">podsumowanie miesiąca</span>
      </article>
    </section>
  )
}
