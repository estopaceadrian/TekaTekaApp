const WINDOW_MS = 10 * 60 * 1000
const MAX_WRITES = 8

const hits = new Map<string, number[]>()

export function allowWrite(key: string, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= MAX_WRITES) {
    hits.set(key, recent)
    return false
  }

  recent.push(now)
  hits.set(key, recent)
  return true
}

export function resetRateLimit() {
  hits.clear()
}
