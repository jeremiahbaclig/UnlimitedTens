import { Play } from 'lucide-react'
import type { HistoricalRound as Round } from '../types'
import { computeStats } from '../engine/stats'
import { InProgressRound } from '../components/InProgressRound'
import type { GameState } from '../engine/gameEngine'
import { HistoricalRound } from '../components/HistoricalRound'
import { pct } from '../utils/format'

interface Props {
  history: Round[]
  active: GameState[]
  onResume: (sessionId: string) => void
  onPlay: () => void
  onOpenRound: (id: string) => void
  onStats: () => void
}

export function Home({ history, active, onResume, onPlay, onOpenRound, onStats }: Props) {
  const stats = computeStats(history)
  return (
    <div className="space-y-10">
      <section className="flex flex-col items-center gap-5 py-8 text-center sm:py-14">
        <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
          Top <span className="text-green-500">10</span> Arcade
        </h1>
        <p className="max-w-md text-stone-600 dark:text-stone-400">
          Name all ten before you run out of guesses. Unlimited rounds, no sign-in, works offline.
        </p>
        <button
          type="button"
          autoFocus
          onClick={onPlay}
          className="inline-flex items-center gap-3 rounded-2xl bg-green-500 px-14 py-5 text-3xl font-black uppercase tracking-wider text-stone-950 shadow-lg shadow-green-500/30 transition hover:-translate-y-0.5 hover:bg-green-400 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-green-600 active:translate-y-0"
        >
          <Play aria-hidden className="size-7 fill-current" /> Play
        </button>
        {stats.played > 0 && (
          <button type="button" onClick={onStats} className="text-sm text-stone-500 underline-offset-4 hover:underline">
            {stats.played} played · {stats.won} won · {pct(stats.accuracy)} accuracy · best {stats.bestScore}
          </button>
        )}
      </section>

      <section aria-labelledby="history-heading" className="space-y-3">
        <h2 id="history-heading" className="text-sm font-bold uppercase tracking-widest text-stone-500">
          Historical rounds
        </h2>
        {history.length === 0 && active.length === 0 ? (
          <p className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-stone-500 dark:border-stone-700">
            No rounds yet. Press Play to get started.
          </p>
        ) : (
          <ul className="grid gap-2">
            {active.map((g) => (
              <InProgressRound key={g.sessionId} game={g} onResume={onResume} />
            ))}
            {history.map((r) => (
              <HistoricalRound key={r.id} round={r} onOpen={onOpenRound} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
