import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError, auth } from '../auth/index.ts'
import { handleOptions, readTextBody, sendJson } from '../../core/http.ts'
import { readSessionToken } from '../../core/session.ts'
import { invalidatePinReads, pinsService } from '../pins/index.ts'
import { createSocialService, SocialError } from '../social/index.ts'
import { db } from '../../core/db.ts'

const social = createSocialService(db)

export async function handleAdminRequest(
  req: IncomingMessage,
  res: ServerResponse,
  action: string,
  id?: string,
) {
  if (handleOptions(req, res)) return

  try {
    auth.requireAdmin(readSessionToken(req))

    if (req.method === 'GET' && action === 'review-pins') {
      return sendJson(res, 200, { pins: pinsService.listReviewPins() })
    }

    if (req.method !== 'POST') throw new SocialError(405, 'Method not allowed.')

  if (action === 'hide-pin' && id) {
      pinsService.hide(id)
      invalidatePinReads()
      return sendJson(res, 200, { ok: true })
    }
    if (action === 'hide-comment' && id) {
      social.hideComment(id)
      return sendJson(res, 200, { ok: true })
    }

    throw new SocialError(404, 'Not found.')
  } catch (error) {
    if (error instanceof SocialError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof AuthError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof SyntaxError) return sendJson(res, 400, { error: 'Send valid JSON.' })
    void readTextBody(req).catch(() => undefined)
    sendJson(res, 500, { error: 'Something went wrong.' })
  }
}