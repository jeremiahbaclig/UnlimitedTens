import { Trophy, XCircle } from 'lucide-react'
import type { HistoricalRound } from '../types'
import { formatDateTime, formatDuration } from '../utils/format'

/** Shared by the live results screen and the read-only historical results screen. */
export function ResultsSummary({ round, showDate = false }: { round: HistoricalRound; showDate?: boolean }) {
  const won = round.status === 'won'
  const incorrect = round.guesses.filter((g) => !g.correct)
  return (
    <section aria-label="Results" className="animate-fade-up space-y-4 rounded-2xl border-2 border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-center gap-3">
        {won ? <Trophy aria-hidden className="size-8 text-green-500" /> : <XCircle aria-hidden className="size-8 text-rose-500" />}
        <div>
          <h2 className="text-xl font-black">{won ? 'You got all ten!' : 'Out of guesses'}</h2>
          {showDate && <p className="text-sm text-stone-500">Played {formatDateTime(round.completedAt)}</p>}
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-3 text-center">
        <Stat label="Score" value={round.score.toLocaleString()} />
        <Stat label="Correct" value={`${round.correctCount}/10`} />
        <Stat label="Time" value={formatDuration(round.durationMs)} />
      </dl>
      <div>
        <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-stone-500">Incorrect guesses ({incorrect.length})</h3>
        {incorrect.length ? (
          <ul className="flex flex-wrap gap-2">
            {incorrect.map((g, i) => (
              <li key={i} className="rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-900 dark:bg-rose-950 dark:text-rose-200">
                {g.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-stone-500">None — perfect round!</p>
        )}
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-stone-100 px-2 py-3 dark:bg-stone-800">
      <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="text-2xl font-black tabular-nums">{value}</dd>
    </div>
  )
}
