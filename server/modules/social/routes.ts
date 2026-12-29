import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError } from '../auth/service.ts'
import { auth } from '../auth/routes.ts'
import { db } from '../../core/db.ts'
import { BodyTooLargeError, handleOptions, readTextBody, sendJson } from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { readSessionToken } from '../../core/session.ts'
import { createSocialService, SocialError } from './service.ts'

const social = createSocialService(db)

function parseOffset(url: string) {
  return Math.max(0, Math.floor(Number(new URL(url, 'http://x').searchParams.get('offset')) || 0))
}

export async function handleSocialRequest(
  req: IncomingMessage,
  res: ServerResponse,
  path: string,
) {
  if (handleOptions(req, res)) return

  try {
    const token = readSessionToken(req)
    const user = auth.userForToken(token)
    const parts = path.split('/')
    const scope = parts[2]
    const id = parts[3]
    const kind = parts[4]

    if (req.method === 'GET' && scope === 'pins' && kind === 'comments') {
      return sendJson(res, 200, social.comments(id, parseOffset(req.url ?? '/')))
    }
    if (req.method === 'GET' && scope === 'pins' && kind === 'reactions') {
      return sendJson(res, 200, social.reactions('pin', id, user?.id ?? null))
    }
    if (req.method === 'GET' && scope === 'pins' && kind === 'confirmations') {
      return sendJson(res, 200, social.confirmations(id, user?.id ?? null))
    }
    if (req.method === 'GET' && scope === 'pins' && kind === 'votes') {
      return sendJson(res, 200, social.votes(id, user?.id ?? null))
    }
    if (req.method === 'GET' && scope === 'comments' && kind === 'reactions') {
      return sendJson(res, 200, social.reactions('comment', id, user?.id ?? null))
    }

    if (req.method !== 'POST') throw new SocialError(405, 'Method not allowed.')

    const actor = auth.requireUser(token)
    if (!allowWrite(`social:${actor.id}`)) {
      throw new SocialError(429, 'Too many requests. Try again later.')
    }

    const input = JSON.parse((await readTextBody(req)) || '{}') as Record<string, unknown>
    const text = (value: unknown) => (typeof value === 'string' ? value : '')

    if (scope === 'pins' && kind === 'comments') {
      return sendJson(
        res,
        201,
        social.comment(id, actor.id, text(input.body), text(input.parentId) || null),
      )
    }
    if (scope === 'pins' && kind === 'reactions') {
      return sendJson(res, 200, social.react('pin', id, actor.id, text(input.emoji)))
    }
    if (scope === 'pins' && kind === 'confirmations') {
      const lat = typeof input.lat === 'number' ? input.lat : Number(input.lat)
      const lng = typeof input.lng === 'number' ? input.lng : Number(input.lng)
      return sendJson(res, 200, social.confirm(id, actor.id, { lat, lng }))
    }
    if (scope === 'pins' && kind === 'votes') {
      const value = typeof input.value === 'number' ? input.value : Number(input.value)
      return sendJson(res, 200, social.vote(id, actor.id, value))
    }
    if (scope === 'pins' && kind === 'report') {
      return sendJson(res, 200, social.report(actor.id, { pinId: id, reason: text(input.reason) }))
    }
    if (scope === 'comments' && kind === 'reactions') {
      return sendJson(res, 200, social.react('comment', id, actor.id, text(input.emoji)))
    }
    if (scope === 'comments' && kind === 'report') {
      return sendJson(
        res,
        200,
        social.report(actor.id, { commentId: id, reason: text(input.reason) }),
      )
    }

    throw new SocialError(404, 'Not found.')
  } catch (error) {
    if (error instanceof SocialError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof AuthError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof BodyTooLargeError) return sendJson(res, 413, { error: 'Request is too large.' })
    if (error instanceof SyntaxError) return sendJson(res, 400, { error: 'Send valid JSON.' })
    sendJson(res, 500, { error: 'Something went wrong.' })
  }
}