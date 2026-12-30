import {
  MAX_LOGIN_ATTEMPTS,
  MAX_WRITES,
  RATE_WINDOW_MS,
} from '../../shared/config.ts'

const WINDOW_MS = RATE_WINDOW_MS

type Bucket = {
  tokens: number
  updatedAt: number
}

const buckets = new Map<string, Bucket>()

export function allowKeyed(key: string, max: number, now = Date.now()): boolean {
  const refillPerMs = max / WINDOW_MS
  const current = buckets.get(key) ?? { tokens: max, updatedAt: now }
  const elapsed = Math.max(0, now - current.updatedAt)
  const tokens = Math.min(max, current.tokens + elapsed * refillPerMs)
  if (tokens < 1) {
    buckets.set(key, { tokens, updatedAt: now })
    return false
  }

  buckets.set(key, { tokens: tokens - 1, updatedAt: now })
  return true
}

export function allowWrite(key: string, now = Date.now()): boolean {
  return allowKeyed(key, MAX_WRITES, now)
}

export function allowLogin(key: string, now = Date.now()): boolean {
  return allowKeyed(`login:${key}`, MAX_LOGIN_ATTEMPTS, now)
}

export function resetRateLimit() {
  buckets.clear()
}
