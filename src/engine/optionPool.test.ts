import { describe, expect, it } from 'vitest'
import { buildOptions } from './optionPool'
import { questions, optionSets } from '../data'

const get = (id: string) => questions.find((x) => x.id === id)!

describe('buildOptions', () => {
  it('offers only the 50 states for a states question', () => {
    const opts = buildOptions(get('history-last-us-states'), [], optionSets)
    expect(opts).toHaveLength(50)
    expect(opts).not.toContain('Russia')
  })

  it('offers only currencies for the currencies question', () => {
    const opts = buildOptions(get('general-most-traded-currencies'), [], optionSets)
    expect(opts).toContain('Swedish Krona')
    expect(opts.every((o) => /Dollar|Euro|Yen|Pound|Yuan|Franc|Krona|Krone|Won|Rupee|Peso|Rand|Real|Zloty|Baht|Shekel|Koruna|Forint|Lira|Ruble|Rupiah|Ringgit|Riyal|Dirham|Naira|Dong|Dinar|Leu/.test(o))).toBe(true)
  })

  it('removes guessed entries', () => {
    expect(buildOptions(get('history-last-us-states'), ['texas'], optionSets)).not.toContain('Texas')
  })

  it('has lists that include every real answer and stay within 50 entries', () => {
    for (const q of questions) {
      const opts = buildOptions(q, [], optionSets)
      expect(opts.length, q.id).toBeLessThanOrEqual(50)
      expect(opts.length, q.id).toBeGreaterThanOrEqual(10)
      for (const a of q.answers) expect(opts, q.id).toContain(a.answer)
    }
  })
})
