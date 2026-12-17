import type { Question } from '../types'
import { answerKeys } from '../engine/answerMatcher'

const modules = import.meta.glob<Question[]>('./questions/*.json', { eager: true, import: 'default' })

export function validateQuestions(questions: Question[]): string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const q of questions) {
    if (ids.has(q.id)) errors.push(`${q.id}: duplicate id`)
    ids.add(q.id)
    for (const f of ['title', 'category', 'description', 'metric', 'difficulty', 'source'] as const) {
      if (!q[f]) errors.push(`${q.id}: missing ${f}`)
    }
    if (q.answers.length !== 10) errors.push(`${q.id}: must have exactly 10 answers`)
    q.answers.forEach((a, i) => {
      if (a.rank !== i + 1) errors.push(`${q.id}: answer ${i + 1} has rank ${a.rank}`)
    })
    const seen = new Map<string, number>()
    for (const a of q.answers) {
      for (const key of new Set(answerKeys(a))) {
        const prev = seen.get(key)
        if (prev !== undefined && prev !== a.rank) errors.push(`${q.id}: "${key}" matches ranks ${prev} and ${a.rank}`)
        seen.set(key, a.rank)
      }
    }
  }
  return errors
}

export const questions: Question[] = Object.values(modules).flat()
export { default as optionSets } from './optionSets.json'
