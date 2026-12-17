export const STORAGE_VERSION = 1

interface Envelope<T> {
  version: number
  data: T
}

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** Reads a versioned envelope. Corrupted or unknown-version payloads are quarantined and ignored. */
export function readEnvelope(key: string): unknown | null {
  const store = safeStorage()
  if (!store) return null
  let raw: string | null
  try {
    raw = store.getItem(key)
  } catch {
    return null
  }
  if (raw === null) return null
  try {
    const parsed = JSON.parse(raw) as Envelope<unknown>
    if (parsed && typeof parsed === 'object' && parsed.version === STORAGE_VERSION && 'data' in parsed) {
      return parsed.data
    }
  } catch {
    // fall through to quarantine
  }
  try {
    store.setItem(`${key}.corrupt`, raw)
    store.removeItem(key)
  } catch {
    // ignore
  }
  return null
}

export function writeEnvelope(key: string, data: unknown): boolean {
  const store = safeStorage()
  if (!store) return false
  try {
    store.setItem(key, JSON.stringify({ version: STORAGE_VERSION, data }))
    return true
  } catch {
    return false
  }
}

export function removeKey(key: string): void {
  try {
    safeStorage()?.removeItem(key)
    safeStorage()?.removeItem(`${key}.corrupt`)
  } catch {
    // ignore
  }
}
