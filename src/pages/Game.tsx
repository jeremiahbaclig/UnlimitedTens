import { useEffect, useMemo, useRef, useState } from 'react'
import { Home as HomeIcon, Play, X } from 'lucide-react'
import type { HistoricalRound } from '../types'
import {
  MAX_INCORRECT,
  foundRanks,
  getStatus,
  remainingIncorrect,
  submitGuess,
  toHistoricalRound,
  type GameState,
} from '../engine/gameEngine'
import { GameBoard } from '../components/GameBoard'
import { GameHeader } from '../components/GameHeader'
import { GuessInput } from '../components/GuessInput'
import { buildOptions } from '../engine/optionPool'
import { optionSets } from '../data'
import { ResultsSummary } from '../components/ResultsSummary'

interface Props {
  initial: GameState
  onProgress: (game: GameState) => void
  onComplete: (round: HistoricalRound) => void
  onPlayAgain: () => void
  onHome: () => void
}

export function Game({ initial, onProgress, onComplete, onPlayAgain, onHome }: Props) {
  const [game, setGame] = useState<GameState>(initial)
  const status = getStatus(game)
  const found = foundRanks(game)
  const options = useMemo(() => {
    const done = game.question.answers.filter((a) => found.has(a.rank)).map((a) => a.answer)
    return buildOptions(game.question, [...game.guesses.map((g) => g.text), ...done], optionSets)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.question, game.guesses])
  const remaining = remainingIncorrect(game)
  const finished = status !== 'playing'
  const round = finished ? toHistoricalRound(game) : null
  const saved = useRef(false)
  const playAgainRef = useRef<HTMLButtonElement>(null)

  // Persist every in-progress state (including the empty start) so the round can be resumed.
  useEffect(() => {
    if (!finished) onProgress(game)
  }, [game, finished, onProgress])

  useEffect(() => {
    if (round && !saved.current) {
      saved.current = true
      onComplete(round)
      playAgainRef.current?.focus()
    }
  }, [round, onComplete])

  // Mirror state in a ref so rapid Enter presses always see the latest game.
  const latest = useRef(game)
  function handleGuess(text: string) {
    const { state, result } = submitGuess(latest.current, text)
    latest.current = state
    setGame(state)
    return result
  }

  return (
    <div className="space-y-5">
      <GameHeader question={game.question} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-100 px-4 py-2.5 dark:bg-stone-900" aria-label="Progress">
        <p className="font-semibold">
          Found <span data-testid="found-count">{found.size}</span>/10
        </p>
        <p className="flex items-center gap-1.5 font-semibold" aria-label={`${remaining} incorrect guesses remaining`}>
          <span className="mr-1 text-sm text-stone-500">Guesses left</span>
          {Array.from({ length: MAX_INCORRECT }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className={`grid size-6 place-items-center rounded-full ${
                i < remaining ? 'bg-green-400 text-stone-950' : 'bg-rose-500 text-white'
              }`}
            >
              {i >= remaining && <X className="size-4" />}
            </span>
          ))}
        </p>
      </div>

      <GuessInput disabled={finished} onGuess={handleGuess} options={options} />
      <GameBoard question={game.question} found={found} reveal={finished} />

      {round && (
        <>
          <ResultsSummary round={round} />
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              ref={playAgainRef}
              type="button"
              onClick={onPlayAgain}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-500 px-6 py-4 text-lg font-black uppercase tracking-wide text-stone-950 hover:bg-green-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
            >
              <Play aria-hidden className="size-5 fill-current" /> Play again
            </button>
            <button
              type="button"
              onClick={onHome}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-stone-300 px-6 py-4 font-bold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800"
            >
              <HomeIcon aria-hidden className="size-5" /> Home
            </button>
          </div>
        </>
      )}
    </div>
  )
}
