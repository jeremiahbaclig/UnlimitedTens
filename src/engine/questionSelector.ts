import type { Question } from '../types'

/**
 * Questions played in the current "cycle": history (oldest → newest) is replayed and the
 * set resets each time every question has been played once.
 */
export function playedInCurrentCycle(playedOldestFirst: string[], allIds: string[]): Set<string> {
  const all = new Set(allIds)
  let cycle = new Set<string>()
  for (const id of playedOldestFirst) {
    if (!all.has(id)) continue
    cycle.add(id)
    if (cycle.size >= all.size) cycle = new Set()
  }
  return cycle
}

export function selectQuestion(
  questions: Question[],
  playedOldestFirst: string[],
  rng: () => number = Math.random,
): Question {
  if (questions.length === 0) throw new Error('No questions available')
  const played = playedInCurrentCycle(
    playedOldestFirst,
    questions.map((q) => q.id),
  )
  const pool = questions.filter((q) => !played.has(q.id))
  let candidates = pool.length > 0 ? pool : questions
  // At a cycle boundary, avoid serving the question that was just played.
  const last = playedOldestFirst[playedOldestFirst.length - 1]
  if (candidates.length > 1 && candidates.length === questions.length) {
    candidates = candidates.filter((q) => q.id !== last)
  }
  return candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))]
}
