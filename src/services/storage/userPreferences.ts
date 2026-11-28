const STORAGE_KEY = 'shiftcalc-preferences-v1'

export interface UserPreferences {
  darkMode: boolean
  showWeekNumbers: boolean
}

export const defaultUserPreferences: UserPreferences = {
  darkMode: false,
  showWeekNumbers: false,
}

export function loadUserPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultUserPreferences
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return defaultUserPreferences
    const saved = value as Partial<UserPreferences>
    return {
      darkMode: typeof saved.darkMode === 'boolean' ? saved.darkMode : false,
      showWeekNumbers:
        typeof saved.showWeekNumbers === 'boolean' ? saved.showWeekNumbers : false,
    }
  } catch {
    return defaultUserPreferences
  }
}

export function saveUserPreferences(preferences: UserPreferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    // Keep current session preferences if browser storage is unavailable.
  }
}
