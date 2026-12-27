import type { IncomingMessage, ServerResponse } from 'node:http'
import { parseAreaQuery } from '../../core/geo.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { duplicatePinError } from './duplicates.ts'
import { pinsService, type PinsService } from './service.ts'
import { parseNewPin } from './validation.ts'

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

    const visitor = req.socket.remoteAddress ?? 'unknown'
    if (!allowWrite(visitor)) {
      sendJson(res, 429, { error: 'Too many pins saved. Try again in a few minutes.' })
      return
    }

    sendJson(res, 201, service.create(parsed))
    return
  }

  sendJson(res, 405, { error: 'Use GET or POST for pins.' })
}
