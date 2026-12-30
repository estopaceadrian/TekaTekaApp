export function retryDelayMs(
  attempt: number,
  baseMs: number,
  random = Math.random,
): number {
  const exp = baseMs * 2 ** Math.max(0, attempt)
  const jitter = 0.5 + random() * 0.5
  return Math.round(exp * jitter)
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}
