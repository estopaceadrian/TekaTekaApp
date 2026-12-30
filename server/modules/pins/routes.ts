import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError, auth } from '../auth/index.ts'
import { parseAreaQuery } from '../../core/geo.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { readSessionToken } from '../../core/session.ts'
import { fingerprintBody, replayIdempotent, sendIdempotent } from '../../core/idempotency.ts'
import { POINTS_PIN_CREATE } from '../../../shared/gamification/points.ts'
import { db } from '../../core/db.ts'
import { duplicatePinError } from './duplicates.ts'
import { createGamificationService } from '../gamification/index.ts'
import { cachedChangelog, cachedPinList, invalidatePinReads } from './readCache.ts'
import { pinsService, type PinsService } from './service.ts'
import { parseNewPin } from './validation.ts'

const gamification = createGamificationService(db)

export async function handlePinChangelogRequest(
  req: IncomingMessage,
  res: ServerResponse,
  service: PinsService = pinsService,
) {
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Use GET for the pin changelog.' })
    return
  }
  const area = parseAreaQuery(req.url ?? '/')
  if (typeof area === 'string') {
    sendJson(res, 400, { error: area })
    return
  }
  sendJson(res, 200, cachedChangelog(area, () => service.listChangelog(area)))
}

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
    sendJson(res, 200, cachedPinList(area, () => service.list(area)))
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

    const fingerprint = fingerprintBody(raw)
    if (replayIdempotent(req, res, user.id, 'POST /api/pins', fingerprint)) return

    const duplicate = service.findDuplicate(parsed)
    if (duplicate) {
      sendJson(res, 409, { error: duplicatePinError(duplicate) })
      return
    }

    if (!allowWrite(`pin:${user.id}`)) {
      sendJson(res, 429, { error: 'Too many pins saved. Try again in a few minutes.' })
      return
    }

    sendIdempotent(req, res, user.id, 'POST /api/pins', fingerprint, () => {
      const duplicateNow = service.findDuplicate(parsed)
      if (duplicateNow) {
        return { status: 409, body: { error: duplicatePinError(duplicateNow) } }
      }
      const created = service.create(parsed, user.id)
      const points = gamification.awardPoints(user.id, POINTS_PIN_CREATE)
      gamification.syncBadges(user.id, user.username)
      invalidatePinReads()
      return {
        status: 201,
        body: { ...created, pointsEarned: POINTS_PIN_CREATE, points },
      }
    })
    return
  }

  sendJson(res, 405, { error: 'Use GET or POST for pins.' })
}