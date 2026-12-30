import type { AnalyticsEventName } from '../../../shared/analytics/events.ts'

const VISITOR_KEY = 'tekateka:visitor-id'
const SIMULATED_KEY = 'tekateka:simulated'
const API_BASE = import.meta.env.VITE_API_BASE ?? ''

function visitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY)
    if (existing) return existing
    const next = `v_${crypto.randomUUID().replaceAll('-', '').slice(0, 24)}`
    localStorage.setItem(VISITOR_KEY, next)
    return next
  } catch {
    return 'v_anonymous'
  }
}

export function markSimulatedFromUrl() {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  if (params.get('simulated') === '1') {
    sessionStorage.setItem(SIMULATED_KEY, '1')
  }
}

export function isSimulated(): boolean {
  try {
    return sessionStorage.getItem(SIMULATED_KEY) === '1'
  } catch {
    return false
  }
}

export function environment(): 'dev' | 'prod' {
  return import.meta.env.PROD ? 'prod' : 'dev'
}

export function track(
  name: AnalyticsEventName,
  properties?: Record<string, string | number | boolean | null>,
) {
  const body = {
    name,
    visitorId: visitorId(),
    properties,
    environment: environment(),
    simulated: isSimulated(),
  }
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 4000)
  void fetch(`${API_BASE}/api/events`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: controller.signal,
  })
    .catch(() => {
      // Analytics must not block the map.
    })
    .finally(() => {
      window.clearTimeout(timer)
    })
}

export function identifyUser() {
  track('logged_in')
}

export function captureClientError(message: string, route = window.location.pathname) {
  track('client_error', { message: message.slice(0, 180), route })
}
