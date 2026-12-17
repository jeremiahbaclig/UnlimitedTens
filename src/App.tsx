import { useCallback, useState } from 'react'
import { BarChart3, SettingsIcon } from 'lucide-react'
import { questions as allQuestions } from './data'
import { selectQuestion } from './engine/questionSelector'
import { createGame, type GameState } from './engine/gameEngine'
import { clearHistory, loadActive, loadHistory, removeActive, saveActive, saveRound } from './storage/historyStorage'
import { applyTheme, loadSettings, saveSettings } from './storage/settingsStorage'
import type { HistoricalRound, Question, Settings as SettingsType, ThemeSetting } from './types'
import { Game } from './pages/Game'
import { Home } from './pages/Home'
import { HistoricalResults } from './pages/HistoricalResults'
import { Settings } from './pages/Settings'
import { Statistics } from './pages/Statistics'

type View =
  | { name: 'home' }
  | { name: 'game'; game: GameState; key: number }
  | { name: 'round'; id: string; from: 'home' | 'stats' }
  | { name: 'stats' }
  | { name: 'settings' }

export default function App({ questions = allQuestions }: { questions?: Question[] }) {
  const [view, setView] = useState<View>({ name: 'home' })
  const [history, setHistory] = useState<HistoricalRound[]>(loadHistory)
  const [active, setActive] = useState<GameState[]>(loadActive)
  const [settings, setSettings] = useState<SettingsType>(loadSettings)

  const home = () => setView({ name: 'home' })

  const play = useCallback(() => {
    // Oldest first so the selector can replay the cycle.
    const played = [...loadHistory().reverse().map((r) => r.question.id), ...loadActive().map((g) => g.question.id)]
    const game = createGame(selectQuestion(questions, played))
    setView((v) => ({ name: 'game', game, key: (v.name === 'game' ? v.key : 0) + 1 }))
  }, [questions])

  const resume = (id: string) => {
    const game = active.find((g) => g.sessionId === id)
    if (game) setView((v) => ({ name: 'game', game, key: (v.name === 'game' ? v.key : 0) + 1 }))
  }

  const progress = useCallback((game: GameState) => {
    saveActive(game)
    setActive(loadActive())
  }, [])

  const complete = useCallback((round: HistoricalRound) => {
    saveRound(round)
    removeActive(round.id)
    setHistory(loadHistory())
    setActive(loadActive())
  }, [])

  function changeTheme(theme: ThemeSetting) {
    const next = { ...settings, theme }
    setSettings(next)
    saveSettings(next)
    applyTheme(theme)
  }

  const openRound = view.name === 'round' ? history.find((r) => r.id === view.id) : undefined

  return (
    <div className="min-h-screen">
      <nav className="mx-auto flex max-w-2xl items-center justify-between px-4 pt-4">
        <button type="button" onClick={home} className="text-lg font-black tracking-tight">
          Top <span className="text-green-500">10</span>
        </button>
        <div className="flex gap-1">
          <button type="button" aria-label="Statistics" onClick={() => setView({ name: 'stats' })} className="rounded-lg p-2 hover:bg-stone-200 dark:hover:bg-stone-800">
            <BarChart3 aria-hidden className="size-5" />
          </button>
          <button type="button" aria-label="Settings" onClick={() => setView({ name: 'settings' })} className="rounded-lg p-2 hover:bg-stone-200 dark:hover:bg-stone-800">
            <SettingsIcon aria-hidden className="size-5" />
          </button>
        </div>
      </nav>
      <main className="mx-auto max-w-2xl px-4 py-6">
        {view.name === 'home' && (
          <Home history={history} active={active} onResume={resume} onPlay={play} onOpenRound={(id) => setView({ name: 'round', id, from: 'home' })} onStats={() => setView({ name: 'stats' })} />
        )}
        {view.name === 'game' && <Game key={view.key} initial={view.game} onProgress={progress} onComplete={complete} onPlayAgain={play} onHome={home} />}
        {view.name === 'round' &&
          (openRound ? <HistoricalResults round={openRound} onBack={home} /> : <p>Round not found.</p>)}
        {view.name === 'stats' && <Statistics history={history} onBack={home} />}
        {view.name === 'settings' && (
          <Settings
            settings={settings}
            historyCount={history.length}
            onTheme={changeTheme}
            onClearHistory={() => {
              clearHistory()
              setHistory([])
              setActive([])
            }}
            onBack={home}
          />
        )}
      </main>
    </div>
  )
}
