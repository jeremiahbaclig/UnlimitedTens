import { useState } from 'react'
import { Info } from 'lucide-react'
import type { Question } from '../types'

export function GameHeader({ question }: { question: Question }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">{question.category}</p>
      <h1 className="text-2xl font-black leading-tight sm:text-3xl">{question.title}</h1>
      <p className="text-stone-600 dark:text-stone-400">{question.description}</p>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="metric-info"
        className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
      >
        <Info aria-hidden className="size-4" /> Ranking info
      </button>
      {open && (
        <p id="metric-info" className="animate-fade-up rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">
          <span className="font-bold">Ranked by: </span>
          {question.metric}
        </p>
      )}
    </header>
  )
}
