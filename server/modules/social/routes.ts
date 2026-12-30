import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError, auth } from '../auth/index.ts'
import { db } from '../../core/db.ts'
import {
  BodyTooLargeError,
  handleOptions,
  readBody,
  readTextBody,
  sendJson,
} from '../../core/http.ts'
import { allowWrite } from '../../core/rateLimit.ts'
import { readSessionToken } from '../../core/session.ts'
import { fingerprintBody, replayIdempotent, sendIdempotent } from '../../core/idempotency.ts'
import { invalidatePinReads } from '../pins/index.ts'
import {
  MAX_IMAGE_BYTES,
  detectImage,
  imagesService,
  reencodeImage,
} from '../images/index.ts'
import { createSocialService, SocialError } from './service.ts'

function socialFailure(error: unknown): { status: number; body: { error: string } } {
  if (error instanceof SocialError) return { status: error.status, body: { error: error.message } }
  if (error instanceof AuthError) return { status: error.status, body: { error: error.message } }
  throw error
}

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
    const raw = (await readTextBody(req)) || '{}'
    const input = JSON.parse(raw) as Record<string, unknown>
    const text = (value: unknown) => (typeof value === 'string' ? value : '')
    const route = `POST ${path}`
    const fingerprint = fingerprintBody(raw)
    if (replayIdempotent(req, res, actor.id, route, fingerprint)) return
    if (!allowWrite(`social:${actor.id}`)) {
      throw new SocialError(429, 'Too many requests. Try again later.')
    }

    if (scope === 'pins' && kind === 'comments') {
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          return {
            status: 201,
            body: social.comment(id, actor.id, text(input.body), text(input.parentId) || null),
          }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'pins' && kind === 'reactions') {
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          return { status: 200, body: social.react('pin', id, actor.id, text(input.emoji)) }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'pins' && kind === 'confirmations') {
      const lat = typeof input.lat === 'number' ? input.lat : Number(input.lat)
      const lng = typeof input.lng === 'number' ? input.lng : Number(input.lng)
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          const body = social.confirm(id, actor.id, { lat, lng })
          invalidatePinReads()
          return { status: 200, body }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'pins' && kind === 'votes') {
      const value = typeof input.value === 'number' ? input.value : Number(input.value)
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          const body = social.vote(id, actor.id, value)
          invalidatePinReads()
          return { status: 200, body }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'pins' && kind === 'report') {
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          return {
            status: 200,
            body: social.report(actor.id, { pinId: id, reason: text(input.reason) }),
          }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'comments' && kind === 'reactions') {
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          return { status: 200, body: social.react('comment', id, actor.id, text(input.emoji)) }
        } catch (error) {
          return socialFailure(error)
        }
      })
    }
    if (scope === 'comments' && kind === 'report') {
      return sendIdempotent(req, res, actor.id, route, fingerprint, () => {
        try {
          return {
            status: 200,
            body: social.report(actor.id, { commentId: id, reason: text(input.reason) }),
          }
        } catch (error) {
          return socialFailure(error)
        }
      })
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

export async function handleCommentImageUpload(
  req: IncomingMessage,
  res: ServerResponse,
  commentId: string,
) {
  if (handleOptions(req, res)) return

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST to add a comment image.' })
    return
  }

  try {
    const actor = auth.requireUser(readSessionToken(req))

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

    const route = `POST /api/comments/${commentId}/image`
    const fingerprint = fingerprintBody(bytes)
    if (replayIdempotent(req, res, actor.id, route, fingerprint)) return
    if (!allowWrite(`social:${actor.id}`)) {
      throw new SocialError(429, 'Too many requests. Try again later.')
    }

    const comment = social.commentForImage(commentId)
    if (!comment || comment.hidden === 1) {
      throw new SocialError(404, 'Comment not found.')
    }
    if (comment.authorId !== actor.id) {
      throw new SocialError(403, 'Only the comment author can add this photo.')
    }
    if (comment.imageName) {
      throw new SocialError(409, 'This comment already has a photo.')
    }

    const kind = detectImage(bytes)
    if (!kind) {
      throw new SocialError(400, 'Use a JPEG, PNG, or WebP image.')
    }

    let encoded: Buffer
    try {
      encoded = await reencodeImage(bytes, kind)
    } catch {
      throw new SocialError(400, 'Use a JPEG, PNG, or WebP image.')
    }

    const imageName = await imagesService.save(encoded, kind)
    try {
      sendIdempotent(req, res, actor.id, route, fingerprint, () => ({
        status: 200,
        body: social.attachCommentImage(commentId, actor.id, imageName),
      }))
    } catch (error) {
      await imagesService.remove(imageName)
      throw error
    }
  } catch (error) {
    if (error instanceof SocialError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof AuthError) return sendJson(res, error.status, { error: error.message })
    sendJson(res, 500, { error: 'Could not save the comment image.' })
  }
}