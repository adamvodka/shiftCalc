export type ShiftKind = 'day' | 'night'

export interface Shift {
  id: string
  startsAt: string
  endsAt: string
  kind: ShiftKind
}

export interface Holiday {
  date: string
  name: string
}
