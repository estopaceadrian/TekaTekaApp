import type { IncomingMessage, ServerResponse } from 'node:http'
import { visitorKey } from '../../core/clientIp.ts'
import { BodyTooLargeError, handleOptions, readTextBody, sendJson } from '../../core/http.ts'
import { allowLogin } from '../../core/rateLimit.ts'
import { readSessionToken, sessionCookie } from '../../core/session.ts'
import { db } from '../../core/db.ts'
import { createGamificationService } from '../gamification/service.ts'
import { AuthError, createAuthService } from './service.ts'

const authService = createAuthService(db)
const gamification = createGamificationService(db)

function badgesFor(userId: string, username: string) {
  return gamification.badgesForUser(userId, username)
}

export const auth = {
  register(username: string, password: string) {
    return authService.register(username, password)
  },
  login(username: string, password: string) {
    return authService.login(username, password)
  },
  logout(token: string) {
    authService.logout(token)
  },
  userForToken(token: string) {
    return authService.userForToken(token, new Date(), badgesFor)
  },
  requireUser(token: string) {
    return authService.requireUser(token, badgesFor)
  },
  requireAdmin(token: string) {
    return authService.requireAdmin(token, badgesFor)
  },
}

export async function handleAuthRequest(
  req: IncomingMessage,
  res: ServerResponse,
  action: 'login' | 'register' | 'logout' | 'me',
) {
  if (handleOptions(req, res)) return

  try {
    if (req.method === 'GET' && action === 'me') {
      const user = auth.userForToken(readSessionToken(req))
      return sendJson(res, 200, { user })
    }

    if (req.method !== 'POST') {
      throw new AuthError(405, 'Method not allowed.')
    }

    const token = readSessionToken(req)

    if (action === 'logout') {
      auth.logout(token)
      res.setHeader('Set-Cookie', sessionCookie(''))
      return sendJson(res, 200, { ok: true })
    }

    if (!allowLogin(visitorKey(req))) {
      throw new AuthError(429, 'Too many login attempts. Try again later.')
    }

    const input = JSON.parse((await readTextBody(req)) || '{}') as Record<string, unknown>
    const username = typeof input.username === 'string' ? input.username : ''
    const password = typeof input.password === 'string' ? input.password : ''
    const next =
      action === 'register'
        ? auth.register(username, password)
        : auth.login(username, password)

    res.setHeader('Set-Cookie', sessionCookie(next))
    const user = auth.userForToken(next)
    return sendJson(res, 200, { user })
  } catch (error) {
    if (error instanceof AuthError) return sendJson(res, error.status, { error: error.message })
    if (error instanceof BodyTooLargeError) return sendJson(res, 413, { error: error.message })
    if (error instanceof SyntaxError) return sendJson(res, 400, { error: 'Send valid JSON.' })
    sendJson(res, 500, { error: 'Could not sign in.' })
  }
}