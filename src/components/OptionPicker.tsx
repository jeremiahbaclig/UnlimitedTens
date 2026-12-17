import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { normalize } from '../engine/answerMatcher'

interface Props {
  options: string[]
  onSelect: (option: string) => void
  onClose: () => void
}

export function OptionPicker({ options, onSelect, onClose }: Props) {
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    searchRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const filtered = useMemo(() => {
    const key = normalize(query)
    return key ? options.filter((o) => normalize(o).includes(key)) : options
  }, [options, query])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose an answer"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex max-h-[85vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl dark:bg-stone-900"
      >
        <div className="flex items-center gap-2 border-b border-stone-200 p-3 dark:border-stone-800">
          <Search aria-hidden className="size-5 shrink-0 text-stone-400" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered.length === 1) onSelect(filtered[0])
            }}
            aria-label="Filter options"
            placeholder="Filter options…"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-1 text-lg outline-none"
          />
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto p-2" aria-label="Options">
          {filtered.map((o) => (
            <li key={o}>
              <button
                type="button"
                onClick={() => onSelect(o)}
                className="w-full rounded-lg px-3 py-2 text-left hover:bg-green-100 focus-visible:bg-green-100 focus-visible:outline-none dark:hover:bg-green-950 dark:focus-visible:bg-green-950"
              >
                {o}
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="p-4 text-center text-stone-500">No matching options.</li>}
        </ul>
        <p className="border-t border-stone-200 p-2 text-center text-xs text-stone-500 dark:border-stone-800">
          {filtered.length} option{filtered.length === 1 ? '' : 's'} — not all are correct for this question
        </p>
      </div>
    </div>
  )
}
