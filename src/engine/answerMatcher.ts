import type { Question, QuestionAnswer } from '../types'

/** Lowercases, strips diacritics/punctuation and a leading article so "The Beatles" == "beatles". */
export function normalize(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^(the|a|an) (?=.)/, '')
    .replace(/ /g, '')
}

export function answerKeys(answer: QuestionAnswer): string[] {
  return [answer.answer, ...(answer.aliases ?? [])].map(normalize).filter(Boolean)
}

/** Returns the answer a guess refers to, or null when it matches none. */
export function matchGuess(question: Question, guess: string): QuestionAnswer | null {
  const key = normalize(guess)
  if (!key) return null
  return question.answers.find((a) => answerKeys(a).includes(key)) ?? null
}
