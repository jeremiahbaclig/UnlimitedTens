import { describe, expect, it } from 'vitest'
import { buildOptions } from './optionPool'
import { questions, optionSets } from '../data'

describe('buildOptions', () => {
  it('offers only the 50 states for a states question', () => {
    const q = questions.find((x) => x.id === 'history-last-us-states')!
    const opts = buildOptions(questions, q, [], optionSets)
    expect(opts).toHaveLength(50)
    expect(opts).toEqual(expect.arrayContaining(['Hawaii', 'Texas']))
    expect(opts).not.toContain('Russia')
  })

  it('removes guessed entries', () => {
    const q = questions.find((x) => x.id === 'history-last-us-states')!
    expect(buildOptions(questions, q, ['texas'], optionSets)).not.toContain('Texas')
  })

  it('stays within the group for presidents', () => {
    const q = questions.find((x) => x.id === 'history-first-us-presidents')!
    const opts = buildOptions(questions, q, [], optionSets)
    expect(opts).toContain('Joe Biden')
    expect(opts).not.toContain('Alabama')
  })
})
