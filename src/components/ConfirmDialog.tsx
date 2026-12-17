import { useEffect, useRef } from 'react'

interface Props {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="dlg-title" className="animate-pop-in w-full max-w-sm space-y-4 rounded-2xl bg-white p-5 shadow-xl dark:bg-stone-900">
        <h2 id="dlg-title" className="text-lg font-black">
          {title}
        </h2>
        <p className="text-stone-600 dark:text-stone-400">{message}</p>
        <div className="flex justify-end gap-2">
          <button ref={cancelRef} type="button" onClick={onCancel} className="rounded-lg px-4 py-2 font-semibold hover:bg-stone-100 dark:hover:bg-stone-800">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
