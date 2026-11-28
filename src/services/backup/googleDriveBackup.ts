import type { ScheduleState } from '../../types/schedule'
import { parseScheduleBackup, serializeScheduleBackup } from './scheduleBackup'

const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
const BACKUP_FILE_NAME = 'ShiftCalc-backup.json'
const GOOGLE_IDENTITY_SCRIPT = 'https://accounts.google.com/gsi/client'

interface GoogleTokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface GoogleTokenClient {
  requestAccessToken: (options?: { prompt?: string }) => void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (options: {
            client_id: string
            scope: string
            callback: (response: GoogleTokenResponse) => void
            error_callback?: (error: { type?: string; message?: string }) => void
          }) => GoogleTokenClient
        }
      }
    }
  }
}

let identityScriptPromise: Promise<void> | null = null

export function getGoogleDriveClientId() {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? ''
}

export function preloadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (identityScriptPromise) return identityScriptPromise
  identityScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GOOGLE_IDENTITY_SCRIPT}"]`,
    )
    const script = existingScript ?? document.createElement('script')
    const clear = () => {
      identityScriptPromise = null
    }
    script.src = GOOGLE_IDENTITY_SCRIPT
    script.async = true
    script.defer = true
    script.onload = () => {
      clear()
      if (window.google?.accounts?.oauth2) resolve()
      else reject(new Error('Nie udało się załadować logowania Google.'))
    }
    script.onerror = () => {
      clear()
      reject(new Error('Brak połączenia z usługą logowania Google.'))
    }
    if (!existingScript) document.head.appendChild(script)
  })
  return identityScriptPromise
}

function getAccessToken(clientId: string): Promise<string> {
  const tokenApi = window.google?.accounts?.oauth2
  if (!tokenApi) return Promise.reject(new Error('Usługa Google nie jest gotowa.'))
  return new Promise((resolve, reject) => {
    const tokenClient = tokenApi.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error || !response.access_token) {
          reject(
            new Error(
              response.error_description ?? 'Nie udzielono dostępu do Google Drive.',
            ),
          )
          return
        }
        resolve(response.access_token)
      },
      error_callback: (error) =>
        reject(new Error(error.message ?? 'Nie udało się otworzyć okna Google.')),
    })
    tokenClient.requestAccessToken({ prompt: '' })
  })
}

async function driveRequest<T>(
  token: string,
  url: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...init?.headers,
    },
  })
  if (!response.ok) {
    let message = `Google Drive zwrócił błąd (${response.status}).`
    try {
      const error = (await response.json()) as { error?: { message?: string } }
      if (error.error?.message) message = error.error.message
    } catch {
      // Use the generic status message when Google's response is not JSON.
    }
    throw new Error(message)
  }
  return (await response.json()) as T
}

async function findBackupFile(token: string) {
  const params = new URLSearchParams({
    q: `name = '${BACKUP_FILE_NAME}' and trashed = false`,
    spaces: 'drive',
    pageSize: '10',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,modifiedTime)',
  })
  const result = await driveRequest<{
    files?: Array<{ id: string; name: string; modifiedTime?: string }>
  }>(token, `https://www.googleapis.com/drive/v3/files?${params}`)
  return result.files?.[0]
}

function createMultipartBody(json: string, metadata: Record<string, string>) {
  const boundary = `shiftcalc_${crypto.randomUUID().replaceAll('-', '')}`
  const body = [
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${json}\r\n`,
    `--${boundary}--`,
  ].join('')
  return { boundary, body }
}

async function authorize(clientId: string) {
  if (!clientId) throw new Error('Dodaj VITE_GOOGLE_CLIENT_ID, aby włączyć Google Drive.')
  if (!window.google?.accounts?.oauth2) await preloadGoogleIdentity()
  return getAccessToken(clientId)
}

export async function saveBackupToGoogleDrive(schedule: ScheduleState, clientId: string) {
  const token = await authorize(clientId)
  const existing = await findBackupFile(token)
  const json = serializeScheduleBackup(schedule)
  const metadata: Record<string, string> = existing
    ? { name: BACKUP_FILE_NAME }
    : { name: BACKUP_FILE_NAME, mimeType: 'application/json' }
  const { boundary, body } = createMultipartBody(json, metadata)
  const endpoint = existing
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existing.id)}`
    : 'https://www.googleapis.com/upload/drive/v3/files'
  const params = new URLSearchParams({
    uploadType: 'multipart',
    fields: 'id,name,modifiedTime',
  })
  await driveRequest<{ id: string }>(token, `${endpoint}?${params}`, {
    method: existing ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
}

export async function loadBackupFromGoogleDrive(clientId: string) {
  const token = await authorize(clientId)
  const file = await findBackupFile(token)
  if (!file) throw new Error('Nie znaleziono kopii ShiftCalc na tym koncie Google.')
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(file.id)}?alt=media`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  if (!response.ok) throw new Error(`Nie udało się pobrać kopii (${response.status}).`)
  const backup = parseScheduleBackup(await response.text())
  return { backup, modifiedTime: file.modifiedTime }
}
