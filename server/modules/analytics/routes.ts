import type { IncomingMessage, ServerResponse } from 'node:http'
import { db } from '../../core/db.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { readSessionToken } from '../../core/session.ts'
import { auth } from '../auth/index.ts'
import { AnalyticsError, createAnalyticsService } from './service.ts'

const analytics = createAnalyticsService(db)

export { analytics }

export async function handleAnalyticsRequest(
  req: IncomingMessage,
  res: ServerResponse,
  action: 'events' | 'funnel' | 'errors',
) {
  if (handleOptions(req, res)) return

  try {
    if (action === 'funnel') {
      if (req.method !== 'GET') {
        throw new AnalyticsError(405, 'Use GET for the funnel.')
      }
      const url = new URL(req.url ?? '/', 'http://127.0.0.1')
      return sendJson(res, 200, {
        steps: analytics.funnel(url.searchParams.get('includeSimulated') === '1'),
      })
    }

    if (action === 'errors') {
      if (req.method !== 'GET') {
        throw new AnalyticsError(405, 'Use GET for errors.')
      }
      return sendJson(res, 200, { errors: analytics.recentErrors() })
    }

    if (req.method !== 'POST') {
      throw new AnalyticsError(405, 'Use POST to send an event.')
    }

    const input = JSON.parse((await readTextBody(req, 2048)) || '{}') as Record<string, unknown>
    const user = auth.userForToken(readSessionToken(req))
    analytics.capture({
      name: typeof input.name === 'string' ? input.name : '',
      visitorId: typeof input.visitorId === 'string' ? input.visitorId : '',
      userId: user?.id ?? null,
      properties:
        input.properties && typeof input.properties === 'object'
          ? (input.properties as Record<string, unknown>)
          : undefined,
      environment: typeof input.environment === 'string' ? input.environment : 'dev',
      simulated: input.simulated === true,
    })
    return sendJson(res, 200, { ok: true })
  } catch (error) {
    if (error instanceof AnalyticsError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof BodyTooLargeError) return sendJson(res, 413, { error: error.message })
    if (error instanceof SyntaxError) return sendJson(res, 400, { error: 'Send valid JSON.' })
    throw error
  }
}
