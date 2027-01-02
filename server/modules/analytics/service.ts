import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import {
  FUNNEL_STEPS,
  isAnalyticsEventName,
  sanitizeProperties,
  type AnalyticsEnvironment,
  type AnalyticsEventName,
} from '../../../shared/analytics/events.ts'

export class AnalyticsError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const VISITOR_RE = /^[a-zA-Z0-9_-]{8,80}$/

export function createAnalyticsService(db: DatabaseSync) {
  const insert = db.prepare(`
    INSERT INTO analytics_events (
      id, name, visitor_id, user_id, properties, environment, simulated, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const funnelCount = db.prepare(`
    SELECT COUNT(DISTINCT visitor_id) AS count
    FROM analytics_events
    WHERE name = ? AND (? = 1 OR simulated = 0)
  `)
  const recentErrorsQuery = db.prepare(`
    SELECT name, properties, environment, simulated, created_at AS createdAt
    FROM analytics_events
    WHERE name IN ('client_error', 'server_error')
    ORDER BY created_at DESC, rowid DESC
    LIMIT ?
  `)

  return {
    capture(input: {
      name: string
      visitorId: string
      userId?: string | null
      properties?: Record<string, unknown>
      environment?: string
      simulated?: boolean
    }) {
      if (!isAnalyticsEventName(input.name)) {
        throw new AnalyticsError(400, 'Unknown event.')
      }
      if (!VISITOR_RE.test(input.visitorId)) {
        throw new AnalyticsError(400, 'Send a visitor id.')
      }
      const environment: AnalyticsEnvironment =
        input.environment === 'prod' ? 'prod' : 'dev'
      const name = input.name as AnalyticsEventName
      insert.run(
        randomUUID(),
        name,
        input.visitorId,
        input.userId ?? null,
        JSON.stringify(sanitizeProperties(name, input.properties)),
        environment,
        input.simulated ? 1 : 0,
        new Date().toISOString(),
      )
      return { ok: true }
    },

    funnel(includeSimulated = false) {
      return FUNNEL_STEPS.map((name) => {
        const row = funnelCount.get(name, includeSimulated ? 1 : 0) as { count: number }
        return { name, visitors: Number(row.count) }
      })
    },

    recentErrors(limit = 20) {
      const rows = recentErrorsQuery.all(Math.min(Math.max(limit, 1), 50)) as Array<{
        name: string
        properties: string
        environment: string
        simulated: number
        createdAt: string
      }>
      return rows.map((row) => {
        let properties: Record<string, unknown> = {}
        try {
          properties = JSON.parse(row.properties) as Record<string, unknown>
        } catch {
          properties = {}
        }
        return {
          name: row.name,
          message: typeof properties.message === 'string' ? properties.message : '',
          route: typeof properties.route === 'string' ? properties.route : '',
          status: typeof properties.status === 'number' ? properties.status : null,
          environment: row.environment,
          simulated: row.simulated === 1,
          createdAt: row.createdAt,
        }
      })
    },
  }
}
