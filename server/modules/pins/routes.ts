import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError } from '../auth/service.ts'
import { auth } from '../auth/routes.ts'
import { parseAreaQuery } from '../../core/geo.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { readSessionToken } from '../../core/session.ts'
import { POINTS_PIN_CREATE } from '../../../shared/gamification/points.ts'
import { db } from '../../core/db.ts'
import { duplicatePinError } from './duplicates.ts'
import { createGamificationService } from '../gamification/service.ts'
import { pinsService, type PinsService } from './service.ts'
import { parseNewPin } from './validation.ts'

const gamification = createGamificationService(db)

export async function handlePinsRequest(
  req: IncomingMessage,
  res: ServerResponse,
  service: PinsService = pinsService,
) {
  if (handleOptions(req, res)) return

  if (req.method === 'GET') {
    const area = parseAreaQuery(req.url ?? '/')
    if (typeof area === 'string') {
      sendJson(res, 400, { error: area })
      return
    }
    sendJson(res, 200, service.list(area))
    return
  }

  if (req.method === 'POST') {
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

    const parsed = parseNewPin(raw)
    if (typeof parsed === 'string') {
      sendJson(res, 400, { error: parsed })
      return
    }

    const duplicate = service.findDuplicate(parsed)
    if (duplicate) {
      sendJson(res, 409, { error: duplicatePinError(duplicate) })
      return
    }

    if (!allowWrite(`pin:${user.id}`)) {
      sendJson(res, 429, { error: 'Too many pins saved. Try again in a few minutes.' })
      return
    }

    const created = service.create(parsed, user.id)
    const points = gamification.awardPoints(user.id, POINTS_PIN_CREATE)
    gamification.syncBadges(user.id, user.username)
    sendJson(res, 201, { ...created, pointsEarned: POINTS_PIN_CREATE, points })
    return
  }

  sendJson(res, 405, { error: 'Use GET or POST for pins.' })
}