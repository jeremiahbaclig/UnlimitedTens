import { useState } from 'react'
import { ArrowLeft, Trash2 } from 'lucide-react'
import type { Settings as SettingsType, ThemeSetting } from '../types'
import { ConfirmDialog } from '../components/ConfirmDialog'

interface Props {
  settings: SettingsType
  historyCount: number
  onTheme: (t: ThemeSetting) => void
  onClearHistory: () => void
  onBack: () => void
}

const themes: ThemeSetting[] = ['system', 'light', 'dark']

export function Settings({ settings, historyCount, onTheme, onClearHistory, onBack }: Props) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="space-y-6">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-stone-600 dark:text-stone-400">
        <ArrowLeft aria-hidden className="size-4" /> Back
      </button>
      <h1 className="text-3xl font-black">Settings</h1>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-bold uppercase tracking-widest text-stone-500">Theme</legend>
        <div className="flex gap-2" role="radiogroup" aria-label="Theme">
          {themes.map((t) => (
            <label
              key={t}
              className={`cursor-pointer rounded-xl border-2 px-4 py-2 font-semibold capitalize has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-green-500 ${
                settings.theme === t ? 'border-green-500 bg-green-100 text-stone-950 dark:bg-green-950 dark:text-green-100' : 'border-stone-300 dark:border-stone-700'
              }`}
            >
              <input type="radio" name="theme" className="sr-only" checked={settings.theme === t} onChange={() => onTheme(t)} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <section className="space-y-2">
        <h2 className="text-sm font-bold uppercase tracking-widest text-stone-500">Data</h2>
        <p className="text-stone-600 dark:text-stone-400">
          {historyCount} saved round{historyCount === 1 ? '' : 's'} are stored only in this browser.
        </p>
        <button
          type="button"
          disabled={historyCount === 0}
          onClick={() => setConfirming(true)}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-rose-300 px-4 py-2 font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950"
        >
          <Trash2 aria-hidden className="size-4" /> Clear historical rounds
        </button>
      </section>

      {confirming && (
        <ConfirmDialog
          title="Clear all history?"
          message="This permanently deletes every saved round and resets your statistics. Questions you've played may appear again."
          confirmLabel="Clear history"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            onClearHistory()
            setConfirming(false)
          }}
        />
      )}
    </div>
  )
}
