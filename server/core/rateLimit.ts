const WINDOW_MS = 10 * 60 * 1000
const MAX_WRITES = 8
const MAX_LOGIN_ATTEMPTS = 20

const hits = new Map<string, number[]>()

export function allowKeyed(key: string, max: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS)
  if (recent.length >= max) {
    hits.set(key, recent)
    return false
  }

  recent.push(now)
  hits.set(key, recent)
  return true
}

export function allowWrite(key: string, now = Date.now()): boolean {
  return allowKeyed(key, MAX_WRITES, now)
}

export function allowLogin(key: string, now = Date.now()): boolean {
  return allowKeyed(`login:${key}`, MAX_LOGIN_ATTEMPTS, now)
}

export function resetRateLimit() {
  hits.clear()
}