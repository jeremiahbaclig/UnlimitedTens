import { ArrowLeft } from 'lucide-react'
import type { HistoricalRound } from '../types'
import { GameBoard } from '../components/GameBoard'
import { ResultsSummary } from '../components/ResultsSummary'

export function HistoricalResults({ round, onBack }: { round: HistoricalRound; onBack: () => void }) {
  const found = new Set(round.guesses.filter((g) => g.correct && g.rank !== undefined).map((g) => g.rank as number))
  const missed = round.question.answers.filter((a) => !found.has(a.rank))
  const q = round.question
  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100">
        <ArrowLeft aria-hidden className="size-4" /> Back
      </button>
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-green-600 dark:text-green-400">
          {q.category} · Past round
        </p>
        <h1 className="text-2xl font-black sm:text-3xl">{q.title}</h1>
        <p className="text-stone-600 dark:text-stone-400">{q.description}</p>
        <p className="text-sm text-stone-500">
          <span className="font-bold">Ranked by:</span> {q.metric}
        </p>
      </header>
      <ResultsSummary round={round} showDate />
      <p className="text-sm text-stone-500">
        Discovered {found.size} · Missed {missed.length}
      </p>
      <GameBoard question={q} found={found} reveal />
      <section aria-label="Guesses" className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Your guesses, in order</h2>
        <ol className="flex flex-wrap gap-2">
          {round.guesses.map((g, i) => (
            <li
              key={i}
              className={`rounded-full px-3 py-1 text-sm ${
                g.correct
                  ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                  : 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200'
              }`}
            >
              {g.text}
              {g.correct ? ` (#${g.rank})` : ''}
            </li>
          ))}
        </ol>
      </section>
      <p className="text-xs text-stone-500">Source: {q.source}</p>
    </div>
  )
}
