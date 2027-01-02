import { useEffect, useState } from 'react'
import { apiFetch } from '../../lib/http'

type FunnelStep = { name: string; visitors: number }
type ErrorRow = {
  name: string
  message: string
  route: string
  status: number | null
  environment: string
  simulated: boolean
  createdAt: string
}
type Health = { ok: boolean; db: boolean }
type Metrics = {
  latencyMs: { avg: number; p99: number }
  traffic: number
  errors: number
  saturation: number
}

const STEP_LABELS: Record<string, string> = {
  signed_up: 'Signed up',
  location_prompt_shown: 'Location prompt',
  location_granted: 'Location granted',
  map_opened: 'Map opened',
  pin_opened: 'Pin opened',
  pin_confirmed: 'Pin confirmed',
  pin_saved: 'Pin saved',
}

export function OperatorPage() {
  const [includeSimulated, setIncludeSimulated] = useState(true)
  const [steps, setSteps] = useState<FunnelStep[] | null>(null)
  const [errors, setErrors] = useState<ErrorRow[] | null>(null)
  const [health, setHealth] = useState<Health | null>(null)
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    void Promise.all([
      apiFetch(`/api/funnel?includeSimulated=${includeSimulated ? '1' : '0'}`).then((res) => {
        if (!res.ok) throw new Error('Could not load the funnel.')
        return res.json() as Promise<{ steps: FunnelStep[] }>
      }),
      apiFetch('/api/errors').then((res) => {
        if (!res.ok) throw new Error('Could not load errors.')
        return res.json() as Promise<{ errors: ErrorRow[] }>
      }),
      apiFetch('/api/health').then((res) => res.json() as Promise<Health>),
      apiFetch('/api/metrics').then((res) => {
        if (!res.ok) throw new Error('Could not load metrics.')
        return res.json() as Promise<Metrics>
      }),
    ])
      .then(([funnel, errorBody, healthBody, metricsBody]) => {
        if (cancelled) return
        setSteps(funnel.steps)
        setErrors(errorBody.errors)
        setHealth(healthBody)
        setMetrics(metricsBody)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(error instanceof Error ? error.message : 'Could not load the operator view.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [includeSimulated])

  return (
    <div className="app-shell">
      <header className="topbar">
        <span className="brand">TekaTeka</span>
        <p className="topbar-note">Operator</p>
      </header>
      <main className="section-page operator-page">
        <h1>Activation</h1>
        <p className="operator-lede">Funnel, errors, health, and API metrics for this server.</p>
        <label className="operator-toggle">
          <input
            type="checkbox"
            checked={includeSimulated}
            onChange={(event) => setIncludeSimulated(event.target.checked)}
          />
          Include simulated traffic
        </label>
        {loading ? <p className="operator-status">Loading operator data…</p> : null}
        {loadError ? <p className="form-error">{loadError}</p> : null}
        {!loading && !loadError && steps ? (
          <section aria-label="Activation funnel">
            <h2>Funnel</h2>
            {steps.every((step) => step.visitors === 0) ? (
              <p className="operator-status">No visitors in this funnel yet.</p>
            ) : (
              <table className="operator-table">
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((step) => (
                    <tr key={step.name}>
                      <td>{STEP_LABELS[step.name] ?? step.name}</td>
                      <td>{step.visitors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        ) : null}
        {!loading && !loadError && health && metrics ? (
          <section aria-label="Server health and metrics">
            <h2>Server</h2>
            <p className="operator-status">
              {health.ok ? 'Database ok.' : 'Database unavailable.'} Latency {metrics.latencyMs.avg} ms
              avg, {metrics.latencyMs.p99} ms p99. {metrics.traffic} requests, {metrics.errors} errors,{' '}
              {metrics.saturation} in flight.
            </p>
          </section>
        ) : null}
        {!loading && !loadError && errors ? (
          <section aria-label="Recent errors">
            <h2>Errors</h2>
            {errors.length === 0 ? (
              <p className="operator-status">No client or server errors stored.</p>
            ) : (
              <ul className="operator-errors">
                {errors.map((error) => (
                  <li key={`${error.createdAt}-${error.route}-${error.message}`}>
                    <strong>{error.name === 'server_error' ? 'API' : 'Browser'}</strong>
                    {' · '}
                    {error.route || 'unknown route'}
                    {error.status ? ` · ${error.status}` : ''}
                    <span>{error.message || 'No message'}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
      </main>
    </div>
  )
}
