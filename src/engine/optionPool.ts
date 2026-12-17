import type { Question } from '../types'
import { normalize } from './answerMatcher'

/** Candidate lists keyed by question id or `optionGroup` (up to ~50 entries each). */
export type OptionSets = Record<string, string[]>

/**
 * Options for the "pick from a list" modal: the question's own answers plus the list defined
 * for its id (or its `optionGroup`), e.g. the 50 largest countries for a top-10 countries
 * question. Never borrows answers from unrelated questions. Sorted alphabetically so order
 * never hints at rank; guessed entries are removed.
 */
export function buildOptions(current: Question, guessed: string[], sets: OptionSets = {}): string[] {
  const byKey = new Map<string, string>()
  const add = (text: string) => {
    const key = normalize(text)
    if (key && !byKey.has(key)) byKey.set(key, text)
  }
  current.answers.forEach((a) => add(a.answer))
  sets[current.id]?.forEach(add)
  if (current.optionGroup) sets[current.optionGroup]?.forEach(add)

  for (const g of guessed) byKey.delete(normalize(g))
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }))
}
