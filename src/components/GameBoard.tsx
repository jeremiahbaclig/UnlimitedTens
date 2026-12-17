import type { Question } from '../types'
import { AnswerSlot } from './AnswerSlot'

interface Props {
  question: Question
  found: Set<number>
  /** When true, answers not found are revealed as missed. */
  reveal: boolean
}

export function GameBoard({ question, found, reveal }: Props) {
  return (
    <ol className="grid gap-2 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-5" aria-label="Ranked answers">
      {question.answers.map((a) => {
        const state = found.has(a.rank) ? 'found' : reveal ? 'missed' : 'empty'
        return <AnswerSlot key={a.rank} rank={a.rank} answer={a.answer} state={state} />
      })}
    </ol>
  )
}
