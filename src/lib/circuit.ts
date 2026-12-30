export function createCircuitBreaker(failures: number, openMs: number) {
  let consecutive = 0
  let openedAt = 0
  let halfOpen = false

  return {
    allow(now = Date.now()): boolean {
      if (openedAt === 0) return true
      if (now - openedAt < openMs) return false
      halfOpen = true
      return true
    },

    succeed() {
      consecutive = 0
      openedAt = 0
      halfOpen = false
    },

    fail(now = Date.now()) {
      consecutive += 1
      if (halfOpen || consecutive >= failures) {
        openedAt = now
        halfOpen = false
      }
    },
  }
}
