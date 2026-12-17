import { describe, expect, it } from 'vitest'
import { matchGuess, normalize } from './answerMatcher'
import {
  MAX_INCORRECT,
  computeScore,
  createGame,
  foundRanks,
  getStatus,
  remainingIncorrect,
  submitGuess,
  toHistoricalRound,
  type GameState,
} from './gameEngine'
import { playedInCurrentCycle, selectQuestion } from './questionSelector'
import { computeStats } from './stats'
import type { Question } from '../types'

const names = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet']
const q = (id: string): Question => ({
  id,
  title: `Q ${id}`,
  category: 'Test',
  description: 'd',
  metric: 'm',
  difficulty: 'Easy',
  source: 's',
  answers: names.map((n, i) => ({ rank: i + 1, answer: n, aliases: i === 0 ? ['A-One', 'The Alpha Team'] : undefined })),
})

function play(state: GameState, guesses: string[]) {
  return guesses.reduce((s, g, i) => submitGuess(s, g, 1000 + i).state, state)
}

describe('answerMatcher', () => {
  it('normalizes case, accents, punctuation and articles', () => {
    expect(normalize('  The  Beatles! ')).toBe(normalize('beatles'))
    expect(normalize('Café')).toBe('cafe')
    expect(normalize('Wall-E')).toBe(normalize('wall e'))
    expect(normalize('Tom & Jerry')).toBe(normalize('tom and jerry'))
  })

  it('matches case-insensitively and via aliases', () => {
    expect(matchGuess(q('a'), 'BRAVO')?.rank).toBe(2)
    expect(matchGuess(q('a'), 'a-one')?.rank).toBe(1)
    expect(matchGuess(q('a'), 'alpha team')?.rank).toBe(1)
  })

  it('rejects unknown and blank guesses', () => {
    expect(matchGuess(q('a'), 'Zulu')).toBeNull()
    expect(matchGuess(q('a'), '   ')).toBeNull()
    expect(matchGuess(q('a'), '!!!')).toBeNull()
  })
})

describe('gameEngine', () => {
  it('starts with ten empty slots and five guesses', () => {
    const g = createGame(q('a'))
    expect(foundRanks(g).size).toBe(0)
    expect(remainingIncorrect(g)).toBe(MAX_INCORRECT)
    expect(getStatus(g)).toBe('playing')
  })

  it('creates unique session ids', () => {
    expect(createGame(q('a')).sessionId).not.toBe(createGame(q('a')).sessionId)
  })

  it('reveals the actual ranked position for a correct guess', () => {
    const { state, result } = submitGuess(createGame(q('a')), 'echo')
    expect(result).toBe('correct')
    expect([...foundRanks(state)]).toEqual([5])
  })

  it('consumes an attempt for incorrect guesses but not duplicates', () => {
    let s = createGame(q('a'))
    s = submitGuess(s, 'nope').state
    const dup = submitGuess(s, '  NOPE ')
    expect(dup.result).toBe('duplicate')
    expect(remainingIncorrect(dup.state)).toBe(4)
    expect(dup.state.guesses).toHaveLength(1)
  })

  it('does not penalize duplicate correct guesses, including via aliases', () => {
    let s = submitGuess(createGame(q('a')), 'alpha').state
    const dup = submitGuess(s, 'A-One')
    expect(dup.result).toBe('duplicate')
    expect(dup.state.guesses).toHaveLength(1)
    expect(remainingIncorrect(dup.state)).toBe(5)
    s = dup.state
  })

  it('ignores empty guesses', () => {
    const r = submitGuess(createGame(q('a')), '   ')
    expect(r.result).toBe('empty')
    expect(r.state.guesses).toHaveLength(0)
  })

  it('loses after five incorrect guesses and then ignores input', () => {
    const s = play(createGame(q('a')), ['1', '2', '3', '4', '5'])
    expect(getStatus(s)).toBe('lost')
    expect(s.completedAt).toBeDefined()
    expect(submitGuess(s, 'alpha').result).toBe('finished')
  })

  it('wins after ten correct answers, even with four mistakes', () => {
    const s = play(createGame(q('a')), ['x1', 'x2', 'x3', 'x4', ...names])
    expect(getStatus(s)).toBe('won')
    expect(remainingIncorrect(s)).toBe(1)
  })

  it('does not lose on the fifth mistake if that guess came after winning', () => {
    const s = play(createGame(q('a')), [...names, 'late'])
    expect(getStatus(s)).toBe('won')
    expect(s.guesses).toHaveLength(10)
  })

  it('builds a historical round with a question snapshot and score', () => {
    const s = play(createGame(q('a'), 1000), ['Alpha', 'Bravo', 'x1', 'x2', 'x3', 'x4', 'x5'])
    const r = toHistoricalRound(s)
    expect(r).toMatchObject({ id: s.sessionId, status: 'lost', correctCount: 2, incorrectCount: 5, score: 200 })
    expect(r.question.answers).toHaveLength(10)
    expect(r.durationMs).toBe(r.completedAt - r.startedAt)
    expect(r.guesses.map((g) => g.text)).toEqual(['Alpha', 'Bravo', 'x1', 'x2', 'x3', 'x4', 'x5'])
  })

  it('refuses to convert an unfinished game', () => {
    expect(() => toHistoricalRound(createGame(q('a')))).toThrow()
  })

  it('scores win bonuses for unused guesses', () => {
    expect(computeScore(10, 0)).toBe(1250)
    expect(computeScore(10, 4)).toBe(1050)
    expect(computeScore(9, 5)).toBe(900)
  })
})

describe('questionSelector', () => {
  const pool = ['a', 'b', 'c', 'd'].map(q)

  it('never repeats while unplayed questions remain', () => {
    const played: string[] = []
    for (let i = 0; i < 4; i++) {
      const next = selectQuestion(pool, played)
      expect(played).not.toContain(next.id)
      played.push(next.id)
    }
    expect(new Set(played).size).toBe(4)
  })

  it('only offers unplayed questions', () => {
    expect(selectQuestion(pool, ['a', 'b', 'c'], () => 0).id).toBe('d')
  })

  it('allows repeats once every question was played, avoiding the immediate previous one', () => {
    const next = selectQuestion(pool, ['a', 'b', 'c', 'd'], () => 0)
    expect(['a', 'b', 'c']).toContain(next.id)
    expect(playedInCurrentCycle(['a', 'b', 'c', 'd'], pool.map((p) => p.id)).size).toBe(0)
  })

  it('starts a new cycle after exhaustion', () => {
    expect([...playedInCurrentCycle(['a', 'b', 'c', 'd', 'b'], ['a', 'b', 'c', 'd'])]).toEqual(['b'])
  })

  it('works with a single question and rejects empty pools', () => {
    expect(selectQuestion([q('only')], ['only']).id).toBe('only')
    expect(() => selectQuestion([], [])).toThrow()
  })

  it('ignores unknown ids in history', () => {
    expect(selectQuestion(pool, ['zzz'], () => 0).id).toBe('a')
  })
})

describe('computeStats', () => {
  it('derives aggregates from rounds', () => {
    const won = toHistoricalRound(play(createGame(q('a'), 0), [...names]))
    const lost = toHistoricalRound(play(createGame(q('b'), 0), ['Alpha', 'x1', 'x2', 'x3', 'x4', 'x5']))
    const s = computeStats([won, lost])
    expect(s).toMatchObject({ played: 2, won: 1, lost: 1, bestScore: 1250, questionsCompleted: 2 })
    expect(s.averageCorrect).toBe(5.5)
    expect(s.accuracy).toBeCloseTo(11 / 16)
  })

  it('handles an empty history', () => {
    expect(computeStats([])).toMatchObject({ played: 0, averageCorrect: 0, accuracy: 0, bestScore: 0 })
  })
})
