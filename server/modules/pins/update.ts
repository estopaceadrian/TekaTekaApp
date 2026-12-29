import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError } from '../auth/service.ts'
import { auth } from '../auth/routes.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { readSessionToken } from '../../core/session.ts'
import { pinsService } from './service.ts'

export async function handlePinDetailsUpdate(
  req: IncomingMessage,
  res: ServerResponse,
  pinId: string,
) {
  if (handleOptions(req, res)) return
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST to update pin details.' })
    return
  }

  let user
  try {
    user = auth.requireUser(readSessionToken(req))
  } catch (error) {
    if (error instanceof AuthError) {
      sendJson(res, error.status, { error: error.message })
      return
    }
    throw error
  }

  if (!allowWrite(`pin-update:${user.id}`)) {
    sendJson(res, 429, { error: 'Too many pin updates. Try again in a few minutes.' })
    return
  }

  let raw: string
  try {
    raw = await readTextBody(req)
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      sendJson(res, 413, { error: error.message })
      return
    }
    throw error
  }

  let details = ''
  let lat = Number.NaN
  let lng = Number.NaN
  try {
    const input = JSON.parse(raw || '{}') as {
      details?: unknown
      lat?: unknown
      lng?: unknown
    }
    details = typeof input.details === 'string' ? input.details.trim() : ''
    lat = typeof input.lat === 'number' ? input.lat : Number(input.lat)
    lng = typeof input.lng === 'number' ? input.lng : Number(input.lng)
  } catch {
    sendJson(res, 400, { error: 'Send valid JSON.' })
    return
  }

  if (!details) {
    sendJson(res, 400, { error: 'Add details for the pin.' })
    return
  }
  if (details.length > 500) {
    sendJson(res, 400, { error: 'Keep the details under 500 characters.' })
    return
  }

  try {
    const updated = pinsService.updateDetails(pinId, details, { lat, lng })
    if (!updated) {
      sendJson(res, 404, { error: 'Pin not found.' })
      return
    }
    sendJson(res, 200, updated)
  } catch (error) {
    if (error instanceof Error && error.message === 'AREA') {
      sendJson(res, 400, { error: 'Update a pin in your current area.' })
      return
    }
    throw error
  }
}
