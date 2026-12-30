export function createTtlCache<T>(ttlMs: number) {
  const store = new Map<string, { value: T; expiresAt: number }>()

  return {
    get(key: string, now = Date.now()): T | undefined {
      const hit = store.get(key)
      if (!hit) return undefined
      if (hit.expiresAt <= now) {
        store.delete(key)
        return undefined
      }
      return hit.value
    },

    set(key: string, value: T, now = Date.now()) {
      store.set(key, { value, expiresAt: now + ttlMs })
    },

    delete(key: string) {
      store.delete(key)
    },

    clear() {
      store.clear()
    },
  }
}

export type TtlCache<T> = ReturnType<typeof createTtlCache<T>>
