// @vitest-environment jsdom

import { act } from 'react'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DatePicker } from './DatePicker'
import { TimePicker } from './TimePicker'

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

describe('picker popovers', () => {
  it('keeps the time picker open while selecting a portaled hour', () => {
    const onChange = vi.fn()
    const container = mount(
      <TimePicker label="Godzina rozpoczęcia" value="07:00" onChange={onChange} />,
    )

    dispatch(container.querySelector('.time-picker-trigger')!, 'click')
    dispatch(
      container.querySelector('.time-picker-popover .calendar-picker-trigger')!,
      'click',
    )

    const option = [...document.querySelectorAll('[role="option"]')].find(
      (item) => item.textContent?.trim() === '08',
    )!
    dispatch(option, 'pointerdown')
    expect(container.querySelector('.time-picker-popover')).not.toBeNull()

    dispatch(option, 'click')

    expect(onChange).toHaveBeenCalledWith('08:00')
    expect(container.querySelector('.time-picker-popover')).not.toBeNull()
  })

  it('keeps the date picker open while selecting a portaled month', () => {
    const container = mount(
      <DatePicker label="Data testowa" value="2026-01-15" onChange={vi.fn()} />,
    )

    dispatch(container.querySelector('.date-picker-trigger')!, 'click')
    dispatch(
      document.querySelector('.date-picker-toolbar .calendar-picker-trigger')!,
      'click',
    )

    const option = [...document.querySelectorAll('[role="option"]')].find(
      (item) => item.textContent?.trim() === 'marzec',
    )!
    dispatch(option, 'pointerdown')
    expect(document.querySelector('.date-picker-popover')).not.toBeNull()

    dispatch(option, 'click')

    expect(document.querySelector('.date-picker-popover')).not.toBeNull()

    dispatch(
      document.querySelector(
        '.date-picker-toolbar .year-select .calendar-picker-trigger',
      )!,
      'click',
    )
    const yearOption = [...document.querySelectorAll('[role="option"]')].find(
      (item) => item.textContent?.trim() === '2027',
    )!
    dispatch(yearOption, 'pointerdown')
    expect(document.querySelector('.date-picker-popover')).not.toBeNull()

    dispatch(yearOption, 'click')

    expect(document.querySelector('.date-picker-popover')).not.toBeNull()
  })
})
