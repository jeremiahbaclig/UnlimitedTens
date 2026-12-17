import type { HistoricalRound } from '../types'
import { readEnvelope, removeKey, writeEnvelope } from './versionedStorage'

export const HISTORY_KEY = 'top10arcade.history'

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
}
