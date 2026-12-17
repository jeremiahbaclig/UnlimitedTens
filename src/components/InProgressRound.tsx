import { ChevronRight } from 'lucide-react'
import { MAX_INCORRECT, foundRanks, incorrectGuesses, type GameState } from '../engine/gameEngine'
import { lastActivity } from '../storage/historyStorage'
import { formatDateTime } from '../utils/format'

export function InProgressRound({ game, onResume }: { game: GameState; onResume: (sessionId: string) => void }) {
  const correct = foundRanks(game).size
  const incorrect = incorrectGuesses(game).length
  return (
    <li>
      <button
        type="button"
        onClick={() => onResume(game.sessionId)}
        className="flex w-full items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-left hover:border-amber-500 focus-visible:outline-2 focus-visible:outline-green-500 dark:border-amber-800 dark:bg-stone-900"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{game.question.title}</p>
          <p className="truncate text-sm text-stone-500">
            {game.question.category} · {formatDateTime(lastActivity(game))}
          </p>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {correct} correct · {incorrect} incorrect · {MAX_INCORRECT - incorrect} guesses left
          </p>
        </div>
        <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-black uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-300">
          Resume
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-stone-400" />
      </button>
    </li>
  )
}
