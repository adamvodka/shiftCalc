import { act } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createDemoSchedule } from '../../features/schedule/demoSchedule'
import { CalendarAddMenu } from './CalendarAddMenu'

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

function dispatch(target: Element, type: string) {
  act(() => {
    target.dispatchEvent(new MouseEvent(type, { bubbles: true }))
  })
}

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

describe('CalendarAddMenu', () => {
  it('only dismisses on outside click without activating the calendar day', () => {
    const onDayClick = vi.fn()
    const onAddShift = vi.fn()
    const container = mount(
      <>
        <button type="button" onClick={onDayClick}>
          Dzień kalendarza
        </button>
        <CalendarAddMenu
          schedule={createDemoSchedule()}
          onAddShift={onAddShift}
          onAddRotation={vi.fn()}
          canAddRotation
        />
      </>,
    )
    const trigger = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Dodaj do kalendarza"]',
    )!
    const day = container.querySelector('button')!

    dispatch(trigger, 'click')

    const dismissLayer = document.querySelector<HTMLButtonElement>(
      '.calendar-add-dismiss-layer',
    )!
    expect(trigger.getAttribute('aria-expanded')).toBe('true')

    dispatch(day, 'pointerdown')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')

    dispatch(dismissLayer, 'click')

    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(onDayClick).not.toHaveBeenCalled()
    expect(onAddShift).not.toHaveBeenCalled()
  })
})
