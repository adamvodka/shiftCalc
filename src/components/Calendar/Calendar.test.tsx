// @vitest-environment jsdom

import { act } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDemoSchedule } from '../../features/schedule/demoSchedule'
import { Calendar } from './Calendar'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

let cleanup: (() => void) | undefined

function mount(element: ReactNode) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => root.render(element))
  cleanup = () => act(() => root.unmount())
  return container
}

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

describe('Calendar', () => {
  it('renders the week-number column only when enabled', () => {
    const schedule = createDemoSchedule()
    const props = {
      month: new Date(2026, 11, 1),
      schedule,
      holidays: [],
      onMonthChange: vi.fn(),
    }

    const disabled = mount(<Calendar {...props} showWeekNumbers={false} />)
    expect(disabled.querySelector('.week-number-heading')).toBeNull()
    expect(disabled.querySelector('.week-number')).toBeNull()

    const enabled = mount(<Calendar {...props} showWeekNumbers />)
    expect(enabled.querySelector('.calendar-grid.show-week-numbers')).not.toBeNull()
    expect(enabled.querySelector('.week-number-heading')?.textContent).toBe('Tydz.')
    expect(enabled.querySelectorAll('.week-number').length).toBeGreaterThan(0)
  })
})
