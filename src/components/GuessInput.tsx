import { useEffect, useRef, useState } from 'react'
import { CornerDownLeft } from 'lucide-react'
import type { GuessResult } from '../engine/gameEngine'

interface Props {
  disabled: boolean
  onGuess: (text: string) => GuessResult
}

const messages: Partial<Record<GuessResult, string>> = {
  correct: 'Correct!',
  incorrect: 'Not on the list.',
  duplicate: 'Already guessed.',
}

export function GuessInput({ disabled, onGuess }: Props) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<GuessResult | null>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!disabled) inputRef.current?.focus()
  }, [disabled])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (disabled || !text.trim()) return
    const r = onGuess(text)
    setResult(r)
    if (r === 'incorrect' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      rowRef.current?.animate?.(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
        { duration: 300 },
      )
    }
    if (r !== 'empty') setText('')
    inputRef.current?.focus()
  }

  const tone =
    result === 'correct' ? 'text-emerald-600 dark:text-emerald-400' : result === 'incorrect' ? 'text-rose-600 dark:text-rose-400' : 'text-stone-500'

  return (
    <form onSubmit={submit} className="space-y-1.5">
      <div ref={rowRef} className="flex gap-2">
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={disabled}
          aria-label="Your guess"
          placeholder="Type an answer…"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border-2 border-stone-300 bg-white px-4 py-3 text-lg outline-none focus:border-amber-500 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900"
        />
        <button
          type="submit"
          disabled={disabled || !text.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 font-bold text-stone-950 hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:opacity-40"
        >
          Submit <CornerDownLeft aria-hidden className="size-4" />
        </button>
      </div>
      <p role="status" aria-live="polite" className={`h-5 text-sm font-medium ${tone}`}>
        {result && messages[result]}
      </p>
    </form>
  )
}
