import { refreshPolishHolidays } from '../../features/holidays/polishHolidays'

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'offline' | 'error'

export interface SyncSnapshot {
  status: SyncStatus
  message: string
  lastSuccess: string | null
}

const LAST_SUCCESS_KEY = 'shiftcalc.last-sync-success'
const listeners = new Set<(snapshot: SyncSnapshot) => void>()
let inFlight: Promise<SyncSnapshot> | null = null

function readLastSuccess(): string | null {
  try {
    return localStorage.getItem(LAST_SUCCESS_KEY)
  } catch {
    return null
  }
}

let snapshot: SyncSnapshot = {
  status: navigator.onLine ? 'idle' : 'offline',
  message: navigator.onLine ? 'Dane lokalne są aktualne' : 'Brak internetu',
  lastSuccess: readLastSuccess(),
}

function publish(next: SyncSnapshot) {
  snapshot = next
  listeners.forEach((listener) => listener(snapshot))
}

export function getSyncSnapshot(): SyncSnapshot {
  return snapshot
}

export function subscribeSync(listener: (snapshot: SyncSnapshot) => void) {
  listeners.add(listener)
  listener(snapshot)
  return () => {
    listeners.delete(listener)
  }
}

export async function syncAppData(): Promise<SyncSnapshot> {
  if (inFlight) return inFlight
  if (!navigator.onLine) {
    const offline = {
      status: 'offline' as const,
      message: 'Brak internetu. Dane lokalne pozostają dostępne.',
      lastSuccess: readLastSuccess(),
    }
    publish(offline)
    return offline
  }

  publish({
    status: 'syncing',
    message: 'Synchronizowanie danych…',
    lastSuccess: readLastSuccess(),
  })

  inFlight = (async () => {
    const year = new Date().getFullYear()
    try {
      await Promise.all([
        refreshPolishHolidays(year - 1),
        refreshPolishHolidays(year),
        refreshPolishHolidays(year + 1),
      ])
      const lastSuccess = new Date().toISOString()
      try {
        localStorage.setItem(LAST_SUCCESS_KEY, lastSuccess)
      } catch {
        // Synchronization can succeed even if metadata storage is unavailable.
      }
      const success = {
        status: 'success' as const,
        message: 'Zsynchronizowano',
        lastSuccess,
      }
      publish(success)
      window.dispatchEvent(new Event('shiftcalc:data-synced'))
      return success
    } catch (error) {
      const failed = {
        status: 'error' as const,
        message:
          error instanceof Error
            ? error.message
            : 'Nie udało się pobrać aktualnych danych.',
        lastSuccess: readLastSuccess(),
      }
      publish(failed)
      return failed
    } finally {
      inFlight = null
    }
  })()

  return inFlight
}

export function startAutomaticSync() {
  const runWhenOnline = () => {
    if (navigator.onLine) void syncAppData()
  }
  const handleOffline = () => {
    publish({
      status: 'offline',
      message: 'Brak internetu. Dane lokalne pozostają dostępne.',
      lastSuccess: readLastSuccess(),
    })
  }
  window.addEventListener('online', runWhenOnline)
  window.addEventListener('offline', handleOffline)
  window.setTimeout(runWhenOnline, 0)
  return () => {
    window.removeEventListener('online', runWhenOnline)
    window.removeEventListener('offline', handleOffline)
  }
}
