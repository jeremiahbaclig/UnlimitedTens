import { describe, expect, it } from 'vitest'
import { createGame, submitGuess, toHistoricalRound } from '../engine/gameEngine'
import { questions } from '../data'
import { HISTORY_KEY, clearHistory, loadHistory, saveRound } from './historyStorage'
import { SETTINGS_KEY, loadSettings, saveSettings } from './settingsStorage'

function round(ts: number, qi = 0) {
  let s = createGame(questions[qi], ts)
  for (let i = 0; i < 5; i++) s = submitGuess(s, `wrong${i}`, ts + i + 1).state
  return toHistoricalRound(s)
}

describe('historyStorage', () => {
  it('persists rounds and returns newest first', () => {
    const a = round(1000)
    const b = round(2000, 1)
    saveRound(a)
    saveRound(b)
    expect(loadHistory().map((r) => r.id)).toEqual([b.id, a.id])
  })

  it('does not duplicate a round saved twice', () => {
    const a = round(1000)
    saveRound(a)
    saveRound(a)
    expect(loadHistory()).toHaveLength(1)
  })

  it('preserves original guesses and the question snapshot', () => {
    const a = round(1000)
    saveRound(a)
    expect(loadHistory()[0]).toEqual(a)
  })

  it('clears history', () => {
    saveRound(round(1000))
    clearHistory()
    expect(loadHistory()).toEqual([])
  })

  it('recovers from corrupted JSON and quarantines it', () => {
    localStorage.setItem(HISTORY_KEY, '{not json')
    expect(loadHistory()).toEqual([])
    expect(localStorage.getItem(`${HISTORY_KEY}.corrupt`)).toBe('{not json')
    saveRound(round(1000))
    expect(loadHistory()).toHaveLength(1)
  })

  it('ignores unknown storage versions and invalid entries', () => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify({ version: 99, data: [round(1)] }))
    expect(loadHistory()).toEqual([])
    localStorage.setItem(HISTORY_KEY, JSON.stringify({ version: 1, data: [round(1), { junk: true }, null] }))
    expect(loadHistory()).toHaveLength(1)
  })
})

describe('settingsStorage', () => {
  it('defaults and persists the theme', () => {
    expect(loadSettings().theme).toBe('system')
    saveSettings({ theme: 'dark' })
    expect(loadSettings().theme).toBe('dark')
  })

  it('falls back safely on corrupted or invalid values', () => {
    localStorage.setItem(SETTINGS_KEY, 'garbage')
    expect(loadSettings().theme).toBe('system')
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, data: { theme: 'neon' } }))
    expect(loadSettings().theme).toBe('system')
  })
})
