import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  anchorRef: RefObject<HTMLElement | null>
  open: boolean
  onDismiss: () => void
  label: string
  className: string
  children: ReactNode
}

interface Position {
  left: number
  top: number
  maxHeight: number
  visibility: 'hidden' | 'visible'
}

const EDGE_GAP = 8
const ANCHOR_GAP = 7

/** Renders a floating layer outside clipping/scrolling containers and keeps it in the viewport. */
export function AnchoredPopover({
  anchorRef,
  open,
  onDismiss,
  label,
  className,
  children,
}: Props) {
  const popoverRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Position>({
    left: EDGE_GAP,
    top: EDGE_GAP,
    maxHeight: 0,
    visibility: 'hidden',
  })

  useLayoutEffect(() => {
    if (!open) return

    const updatePosition = () => {
      const anchor = anchorRef.current
      const popover = popoverRef.current
      if (!anchor || !popover) return

      const anchorRect = anchor.getBoundingClientRect()
      const popoverRect = popover.getBoundingClientRect()
      const viewportWidth = document.documentElement.clientWidth
      const viewportHeight = document.documentElement.clientHeight
      const width = Math.min(popoverRect.width, viewportWidth - EDGE_GAP * 2)
      const left = Math.max(
        EDGE_GAP,
        Math.min(anchorRect.left, viewportWidth - width - EDGE_GAP),
      )
      const below = viewportHeight - anchorRect.bottom - ANCHOR_GAP - EDGE_GAP
      const above = anchorRect.top - ANCHOR_GAP - EDGE_GAP
      const placeAbove = below < Math.min(popoverRect.height, 280) && above > below
      const maxHeight = Math.max(120, placeAbove ? above : below)
      const top = placeAbove
        ? Math.max(
            EDGE_GAP,
            anchorRect.top - ANCHOR_GAP - Math.min(popoverRect.height, maxHeight),
          )
        : Math.min(viewportHeight - EDGE_GAP, anchorRect.bottom + ANCHOR_GAP)

      setPosition({ left, top, maxHeight, visibility: 'visible' })
    }

    const dismissOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      if (
        anchorRef.current?.contains(event.target) ||
        popoverRef.current?.contains(event.target)
      )
        return
      if (
        event.target instanceof Element &&
        event.target.closest<HTMLElement>('[data-popover-parent]')?.dataset
          .popoverParent === className
      )
        return
      onDismiss()
    }
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDismiss()
    }

    updatePosition()
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [anchorRef, onDismiss, open])

  if (!open) return null

  return createPortal(
    <div
      ref={popoverRef}
      className={className}
      data-theme={anchorRef.current?.closest<HTMLElement>('[data-theme]')?.dataset.theme}
      role="dialog"
      aria-label={label}
      style={{
        position: 'fixed',
        zIndex: 60,
        left: position.left,
        top: position.top,
        maxHeight: position.maxHeight || undefined,
        visibility: position.visibility,
      }}
    >
      {children}
    </div>,
    document.body,
  )
}
