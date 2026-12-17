import type { Settings, ThemeSetting } from '../types'
import { readEnvelope, writeEnvelope } from './versionedStorage'

export const SETTINGS_KEY = 'top10arcade.settings'
export const DEFAULT_SETTINGS: Settings = { theme: 'system' }

const THEMES: ThemeSetting[] = ['system', 'light', 'dark']

export function loadSettings(): Settings {
  const data = readEnvelope(SETTINGS_KEY) as Partial<Settings> | null
  const theme = data && THEMES.includes(data.theme as ThemeSetting) ? (data.theme as ThemeSetting) : DEFAULT_SETTINGS.theme
  return { theme }
}

export function saveSettings(settings: Settings): void {
  writeEnvelope(SETTINGS_KEY, settings)
}

export function applyTheme(theme: ThemeSetting): void {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', !!dark)
}
