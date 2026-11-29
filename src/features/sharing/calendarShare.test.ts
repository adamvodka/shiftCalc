import { describe, expect, it } from 'vitest'
import { createCalendarShareUrl, parseCalendarShareHash } from './calendarShare'
import type { ScheduleState } from '../../types/schedule'

const schedule: ScheduleState = {
  version: 2,
  shiftDefinitions: [
    {
      id: 'day',
      name: 'Dzienna',
      kind: 'day',
      startTime: '07:00',
      endTime: '19:00',
      color: '#6558e8',
    },
  ],
  rotations: [],
  plans: [],
  overrides: [{ date: '2026-03-02', shiftId: 'day' }],
  compensatoryDays: [],
}

describe('calendar sharing links', () => {
  it('round-trips the compact snapshot format', async () => {
    const url = await createCalendarShareUrl(schedule, '2026-03-01', '2026-03-31')
    const snapshot = await parseCalendarShareHash(new URL(url).hash)

    expect(new URL(url).hash).toMatch(/^#share=(g2|j2)\./)
    expect(snapshot).toMatchObject({
      version: 1,
      from: '2026-03-01',
      to: '2026-03-31',
      shifts: [
        {
          date: '2026-03-02',
          name: 'Dzienna',
          kind: 'day',
          startTime: '07:00',
          endTime: '19:00',
          color: '#6558e8',
        },
      ],
    })
  })

  it('continues to open links created with the previous JSON format', async () => {
    const previousSnapshot = {
      version: 1,
      from: '2026-03-01',
      to: '2026-03-31',
      shifts: [],
      holidays: [],
    }
    const encoded = btoa(
      String.fromCharCode(...new TextEncoder().encode(JSON.stringify(previousSnapshot))),
    )
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')

    await expect(parseCalendarShareHash(`#share=j.${encoded}`)).resolves.toEqual(
      previousSnapshot,
    )
  })
})
