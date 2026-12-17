import { Check, X } from 'lucide-react'

export type SlotState = 'empty' | 'found' | 'missed'

interface Props {
  rank: number
  answer: string
  state: SlotState
}

const styles: Record<SlotState, string> = {
  empty: 'border-stone-300 bg-white text-stone-400 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-600',
  found: 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950 dark:text-emerald-100',
  missed: 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100',
}

export function AnswerSlot({ rank, answer, state }: Props) {
  const label =
    state === 'empty' ? `Position ${rank}: not yet guessed` : `Position ${rank}: ${answer}${state === 'missed' ? ' (missed)' : ''}`
  return (
    <li
      aria-label={label}
      data-state={state}
      className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 sm:px-4 sm:py-3 ${styles[state]} ${
        state === 'found' ? 'animate-pop-in' : ''
      }`}
    >
      <span className="w-7 shrink-0 text-right text-lg font-black tabular-nums">{rank}</span>
      <span className="min-w-0 flex-1 text-base leading-tight font-semibold sm:text-lg">
        {state === 'empty' ? <span aria-hidden>&nbsp;</span> : answer}
      </span>
      {state === 'found' && <Check aria-hidden className="size-5 shrink-0" />}
      {state === 'missed' && <X aria-hidden className="size-5 shrink-0" />}
    </li>
  )
}
