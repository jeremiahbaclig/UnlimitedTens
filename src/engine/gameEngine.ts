import type { Guess, HistoricalRound, Question } from '../types'
import { matchGuess, normalize } from './answerMatcher'

export const MAX_INCORRECT = 5
export const ANSWER_COUNT = 10

export type GameStatus = 'playing' | 'won' | 'lost'

export interface GameState {
  sessionId: string
  question: Question
  guesses: Guess[]
  startedAt: number
  completedAt?: number
}

export type GuessResult = 'correct' | 'incorrect' | 'duplicate' | 'empty' | 'finished'

export function newSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function createGame(question: Question, now = Date.now(), sessionId = newSessionId()): GameState {
  return { sessionId, question, guesses: [], startedAt: now }
}

export const foundRanks = (g: Pick<GameState, 'guesses'>): Set<number> =>
  new Set(g.guesses.filter((x) => x.correct && x.rank !== undefined).map((x) => x.rank as number))

export const incorrectGuesses = (g: Pick<GameState, 'guesses'>): Guess[] => g.guesses.filter((x) => !x.correct)

export const remainingIncorrect = (g: Pick<GameState, 'guesses'>): number =>
  Math.max(0, MAX_INCORRECT - incorrectGuesses(g).length)

export function getStatus(g: Pick<GameState, 'guesses'>): GameStatus {
  if (foundRanks(g).size >= ANSWER_COUNT) return 'won'
  if (incorrectGuesses(g).length >= MAX_INCORRECT) return 'lost'
  return 'playing'
}

/** 100 per correct answer, plus 50 per unused incorrect guess on a win. */
export function computeScore(correct: number, incorrect: number): number {
  const won = correct >= ANSWER_COUNT
  return correct * 100 + (won ? Math.max(0, MAX_INCORRECT - incorrect) * 50 : 0)
}

export function submitGuess(
  state: GameState,
  text: string,
  now = Date.now(),
): { state: GameState; result: GuessResult } {
  if (getStatus(state) !== 'playing') return { state, result: 'finished' }
  const trimmed = text.trim()
  if (!normalize(trimmed)) return { state, result: 'empty' }

  const match = matchGuess(state.question, trimmed)
  if (match) {
    if (foundRanks(state).has(match.rank)) return { state, result: 'duplicate' }
  } else if (state.guesses.some((g) => !g.correct && normalize(g.text) === normalize(trimmed))) {
    return { state, result: 'duplicate' }
  }

  const guess: Guess = match
    ? { text: trimmed, correct: true, rank: match.rank, at: now }
    : { text: trimmed, correct: false, at: now }
  const next: GameState = { ...state, guesses: [...state.guesses, guess] }
  if (getStatus(next) !== 'playing') next.completedAt = now
  return { state: next, result: match ? 'correct' : 'incorrect' }
}

export function toHistoricalRound(state: GameState): HistoricalRound {
  const status = getStatus(state)
  if (status === 'playing' || state.completedAt === undefined) throw new Error('Game is not finished')
  const correctCount = foundRanks(state).size
  const incorrectCount = incorrectGuesses(state).length
  return {
    id: state.sessionId,
    question: state.question,
    guesses: state.guesses,
    correctCount,
    incorrectCount,
    status,
    score: computeScore(correctCount, incorrectCount),
    startedAt: state.startedAt,
    completedAt: state.completedAt,
    durationMs: state.completedAt - state.startedAt,
  }
}
