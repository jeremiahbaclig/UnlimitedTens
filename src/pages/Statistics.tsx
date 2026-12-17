import { ArrowLeft } from 'lucide-react'
import type { HistoricalRound } from '../types'
import { computeStats } from '../engine/stats'
import { pct } from '../utils/format'

export function Statistics({ history, onBack }: { history: HistoricalRound[]; onBack: () => void }) {
  const s = computeStats(history)
  const items: [string, string][] = [
    ['Rounds played', String(s.played)],
    ['Won', String(s.won)],
    ['Lost', String(s.lost)],
    ['Average correct', s.averageCorrect.toFixed(1)],
    ['Overall accuracy', pct(s.accuracy)],
    ['Best score', s.bestScore.toLocaleString()],
    ['Questions completed', String(s.questionsCompleted)],
    ['Recent average (last 10)', s.recentAverageCorrect.toFixed(1)],
  ]
  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-stone-600 dark:text-stone-400">
        <ArrowLeft aria-hidden className="size-4" /> Back
      </button>
      <h1 className="text-3xl font-black">Statistics</h1>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
            <dt className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</dt>
            <dd className="text-3xl font-black tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="recent-heading" className="space-y-2">
        <h2 id="recent-heading" className="text-sm font-bold uppercase tracking-widest text-stone-500">
          Recent performance
        </h2>
        {s.recent.length === 0 ? (
          <p className="text-stone-500">Play a round to see your results here.</p>
        ) : (
          <ol className="flex items-end gap-1.5" aria-label="Correct answers in recent rounds, newest first">
            {s.recent.map((r) => (
              <li key={r.id} title={`${r.question.title}: ${r.correctCount}/10`} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t ${r.status === 'won' ? 'bg-emerald-500' : 'bg-rose-400'}`}
                  style={{ height: `${Math.max(4, r.correctCount * 10)}px` }}
                />
                <span className="text-xs tabular-nums text-stone-500">{r.correctCount}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}
