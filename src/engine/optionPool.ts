import type { Question } from '../types'
import { normalize } from './answerMatcher'

/** Complete sets (e.g. all 50 states) keyed by `optionGroup`. */
export type OptionSets = Record<string, string[]>

const MIN_OPTIONS = 25

/**
 * Options for the "pick from a list" modal, scoped to the question's `optionGroup`
 * (answers of all questions in the group plus any complete set), so a states question only
 * offers states. Ungrouped or tiny groups are padded with same-category answers.
 * Sorted alphabetically so order never hints at rank; guessed entries are removed.
 */
export function buildOptions(pool: Question[], current: Question, guessed: string[], sets: OptionSets = {}): string[] {
  const group = current.optionGroup
  const complete = group ? sets[group] : undefined
  const byKey = new Map<string, string>()
  const add = (text: string) => {
    const key = normalize(text)
    if (key && !byKey.has(key)) byKey.set(key, text)
  }
  const addQuestion = (q: Question) => q.answers.forEach((a) => add(a.answer))

  addQuestion(current)
  complete?.forEach(add)
  if (group) pool.filter((q) => q.optionGroup === group).forEach(addQuestion)
  if (!complete && (!group || byKey.size < MIN_OPTIONS)) {
    pool.filter((q) => q.category === current.category).forEach(addQuestion)
  }

  for (const g of guessed) byKey.delete(normalize(g))
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true }))
}
