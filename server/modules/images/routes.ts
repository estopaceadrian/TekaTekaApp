import type { IncomingMessage, ServerResponse } from 'node:http'
import { visitorKey } from '../../core/clientIp.ts'
import {
  BodyTooLargeError,
  allowCors,
  handleOptions,
  readBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { fingerprintBody, replayIdempotent, sendIdempotent } from '../../core/idempotency.ts'
import { POINTS_PIN_PHOTO } from '../../../shared/gamification/points.ts'
import { db } from '../../core/db.ts'
import { auth } from '../auth/index.ts'
import { createGamificationService } from '../gamification/index.ts'
import { invalidatePinReads, pinsService, readUploadToken, type PinsService } from '../pins/index.ts'
import { readSessionToken } from '../../core/session.ts'
import {
  MAX_IMAGE_BYTES,
  contentTypeForImage,
  detectImage,
  imagesService,
  reencodeImage,
  type ImagesService,
} from './service.ts'

const rewards = createGamificationService(db)

export async function handlePinImageUpload(
  req: IncomingMessage,
  res: ServerResponse,
  pinId: string,
  pins: PinsService = pinsService,
  images: ImagesService = imagesService,
) {
  if (handleOptions(req, res)) return

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST to add a pin image.' })
    return
  }

  let bytes: Buffer
  try {
    bytes = await readBody(req, MAX_IMAGE_BYTES, 'Image is too large.')
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      sendJson(res, 413, { error: error.message })
      return
    }
    throw error
  }

  const sessionUser = auth.userForToken(readSessionToken(req))
  const actorId = sessionUser?.id ?? `upload:${visitorKey(req)}`
  const route = `POST /api/pins/${pinId}/image`
  const fingerprint = fingerprintBody(bytes)
  if (replayIdempotent(req, res, actorId, route, fingerprint)) return

  if (!pins.get(pinId)) {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }

  if (!allowWrite(`image:${visitorKey(req)}`)) {
    sendJson(res, 429, { error: 'Too many pin images saved. Try again in a few minutes.' })
    return
  }

  const uploadState = pins.canUploadImage(
    pinId,
    readUploadToken(req.headers['x-pin-upload-token']),
    sessionUser?.id ?? null,
  )
  if (uploadState === 'missing') {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }
  if (uploadState === 'forbidden') {
    sendJson(res, 403, { error: 'Only the pin creator can add this photo.' })
    return
  }
  if (uploadState === 'taken') {
    sendJson(res, 409, { error: 'This pin already has a photo.' })
    return
  }

  const kind = detectImage(bytes)
  if (!kind) {
    sendJson(res, 400, { error: 'Use a JPEG, PNG, or WebP image.' })
    return
  }

  let encoded: Buffer
  try {
    encoded = await reencodeImage(bytes, kind)
  } catch {
    sendJson(res, 400, { error: 'Use a JPEG, PNG, or WebP image.' })
    return
  }

  const imageName = await images.save(encoded, kind)
  const pin = pins.attachImage(pinId, imageName)
  if (!pin) {
    await images.remove(imageName)
    sendJson(res, 409, { error: 'This pin already has a photo.' })
    return
  }

  invalidatePinReads()
  if (pin.authorId && pin.authorUsername) {
    const points = rewards.awardPoints(pin.authorId, POINTS_PIN_PHOTO)
    rewards.syncBadges(pin.authorId, pin.authorUsername)
    sendIdempotent(req, res, actorId, route, fingerprint, () => ({
      status: 200,
      body: { ...pin, pointsEarned: POINTS_PIN_PHOTO, points },
    }))
    return
  }

  sendIdempotent(req, res, actorId, route, fingerprint, () => ({
    status: 200,
    body: pin,
  }))
}

export async function handlePinImageRead(
  req: IncomingMessage,
  res: ServerResponse,
  imageName: string,
  images: ImagesService = imagesService,
) {
  if (handleOptions(req, res)) return

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Use GET to load a pin image.' })
    return
  }

  const bytes = await images.read(imageName)
  if (!bytes) {
    sendJson(res, 404, { error: 'Image not found.' })
    return
  }

  res.statusCode = 200
  allowCors(res)
  res.setHeader('Content-Type', contentTypeForImage(imageName))
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(bytes)
}
