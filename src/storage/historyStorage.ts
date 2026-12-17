import type { HistoricalRound } from '../types'
import { getStatus, type GameState } from '../engine/gameEngine'
import { readEnvelope, removeKey, writeEnvelope } from './versionedStorage'

export const HISTORY_KEY = 'top10arcade.history'
export const ACTIVE_KEY = 'top10arcade.active'

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

export function isHistoricalRound(v: unknown): v is HistoricalRound {
  if (!isObj(v) || !isObj(v.question)) return false
  const q = v.question
  return (
    typeof v.id === 'string' &&
    Array.isArray(v.guesses) &&
    (v.status === 'won' || v.status === 'lost') &&
    typeof v.correctCount === 'number' &&
    typeof v.incorrectCount === 'number' &&
    typeof v.score === 'number' &&
    typeof v.completedAt === 'number' &&
    typeof v.startedAt === 'number' &&
    typeof v.durationMs === 'number' &&
    typeof q.id === 'string' &&
    typeof q.title === 'string' &&
    Array.isArray(q.answers) &&
    q.answers.length === 10
  )
}

/** All saved rounds, newest first. Invalid entries are dropped. */
export function loadHistory(): HistoricalRound[] {
  const data = readEnvelope(HISTORY_KEY)
  if (!Array.isArray(data)) return []
  return data.filter(isHistoricalRound).sort((a, b) => b.completedAt - a.completedAt)
}

export function saveRound(round: HistoricalRound): void {
  const rounds = loadHistory()
  if (rounds.some((r) => r.id === round.id)) return
  writeEnvelope(HISTORY_KEY, [round, ...rounds])
}

export function clearHistory(): void {
  removeKey(HISTORY_KEY)
  removeKey(ACTIVE_KEY)
}

function isActiveGame(v: unknown): v is GameState {
  if (!isObj(v) || !isObj(v.question)) return false
  const q = v.question
  return (
    typeof v.sessionId === 'string' &&
    typeof v.startedAt === 'number' &&
    Array.isArray(v.guesses) &&
    typeof q.id === 'string' &&
    typeof q.title === 'string' &&
    Array.isArray(q.answers) &&
    q.answers.length === 10 &&
    getStatus(v as unknown as GameState) === 'playing'
  )
}

/** Rounds entered but not finished, most recently active first. */
export function lastActivity(g: GameState): number {
  return g.guesses.length ? g.guesses[g.guesses.length - 1].at : g.startedAt
}

export function loadActive(): GameState[] {
  const data = readEnvelope(ACTIVE_KEY)
  if (!Array.isArray(data)) return []
  return data.filter(isActiveGame).sort((a, b) => lastActivity(b) - lastActivity(a))
}

export function saveActive(game: GameState): void {
  const others = loadActive().filter((g) => g.sessionId !== game.sessionId)
  writeEnvelope(ACTIVE_KEY, [game, ...others])
}

export function removeActive(sessionId: string): void {
  writeEnvelope(ACTIVE_KEY, loadActive().filter((g) => g.sessionId !== sessionId))
}
