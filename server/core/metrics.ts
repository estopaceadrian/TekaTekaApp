const SAMPLE_SIZE = 1000

let inFlight = 0
let requests = 0
let errors = 0
const latencies: number[] = []

export function beginRequest() {
  inFlight += 1
}

export function endRequest(status: number, ms: number) {
  inFlight = Math.max(0, inFlight - 1)
  requests += 1
  if (status >= 500) errors += 1
  latencies.push(ms)
  if (latencies.length > SAMPLE_SIZE) latencies.shift()
}

function percentile(values: number[], ratio: number): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((left, right) => left - right)
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * ratio) - 1))
  return sorted[index] ?? 0
}

export function metricsSnapshot() {
  const total = latencies.reduce((sum, value) => sum + value, 0)
  return {
    latencyMs: {
      avg: latencies.length === 0 ? 0 : Math.round(total / latencies.length),
      p99: percentile(latencies, 0.99),
    },
    traffic: requests,
    errors,
    saturation: inFlight,
  }
}

export function resetMetrics() {
  inFlight = 0
  requests = 0
  errors = 0
  latencies.length = 0
}
