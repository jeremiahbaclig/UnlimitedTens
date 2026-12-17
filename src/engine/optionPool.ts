import type { Question } from '../types'
import { normalize } from './answerMatcher'

/**
 * Options for the "pick from a list" modal: every answer from the whole question pool
 * (so the right answers are hidden among plausible wrong ones), sorted alphabetically
 * so the order never hints at rank. Already-guessed entries are removed.
 */
export function buildOptions(pool: Question[], current: Question, guessed: string[]): string[] {
  const skip = new Set(guessed.map(normalize))
  const byKey = new Map<string, string>()
  for (const q of [current, ...pool]) {
    for (const a of q.answers) {
      const key = normalize(a.answer)
      if (key && !skip.has(key) && !byKey.has(key)) byKey.set(key, a.answer)
    }
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }))
}
