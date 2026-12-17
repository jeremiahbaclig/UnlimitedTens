import type { HistoricalRound } from '../types'

export interface Stats {
  played: number
  won: number
  lost: number
  averageCorrect: number
  /** correct / (correct + incorrect) across all guesses, 0–1. */
  accuracy: number
  bestScore: number
  questionsCompleted: number
  recent: HistoricalRound[]
  recentAverageCorrect: number
}

export function computeStats(rounds: HistoricalRound[], recentCount = 10): Stats {
  const played = rounds.length
  const won = rounds.filter((r) => r.status === 'won').length
  const correct = rounds.reduce((s, r) => s + r.correctCount, 0)
  const incorrect = rounds.reduce((s, r) => s + r.incorrectCount, 0)
  const recent = [...rounds].sort((a, b) => b.completedAt - a.completedAt).slice(0, recentCount)
  return {
    played,
    won,
    lost: played - won,
    averageCorrect: played ? correct / played : 0,
    accuracy: correct + incorrect ? correct / (correct + incorrect) : 0,
    bestScore: rounds.reduce((m, r) => Math.max(m, r.score), 0),
    questionsCompleted: new Set(rounds.map((r) => r.question.id)).size,
    recent,
    recentAverageCorrect: recent.length ? recent.reduce((s, r) => s + r.correctCount, 0) / recent.length : 0,
  }
}
