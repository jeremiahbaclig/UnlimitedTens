import { ChevronRight } from 'lucide-react'
import type { HistoricalRound as Round } from '../types'
import { formatDateTime } from '../utils/format'

export function HistoricalRound({ round, onOpen }: { round: Round; onOpen: (id: string) => void }) {
  const won = round.status === 'won'
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(round.id)}
        className="flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left hover:border-green-400 focus-visible:outline-2 focus-visible:outline-green-500 dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{round.question.title}</p>
          <p className="truncate text-sm text-stone-500">
            {round.question.category} · {formatDateTime(round.completedAt)}
          </p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {round.correctCount} correct · {round.incorrectCount} incorrect · {round.correctCount * 10}% complete
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-black uppercase ${
            won ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
          }`}
        >
          {won ? 'Win' : 'Loss'}
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-stone-400" />
      </button>
    </li>
  )
}
