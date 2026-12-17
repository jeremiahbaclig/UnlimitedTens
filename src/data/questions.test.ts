import { describe, expect, it } from 'vitest'
import { questions, validateQuestions } from './index'

describe('question database', () => {
  it('has at least 50 questions', () => {
    expect(questions.length).toBeGreaterThanOrEqual(50)
  })

  it('passes schema validation (10 ranked answers, unique ids, no ambiguous aliases)', () => {
    expect(validateQuestions(questions)).toEqual([])
  })

  it('covers a variety of categories', () => {
    expect(new Set(questions.map((q) => q.category)).size).toBeGreaterThanOrEqual(8)
  })

  it('detects invalid data', () => {
    const bad = [{ ...questions[0] }, { ...questions[0], answers: questions[0].answers.slice(0, 9) }]
    expect(validateQuestions(bad).length).toBeGreaterThanOrEqual(2)
  })
})
