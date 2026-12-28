import type { IncomingMessage, ServerResponse } from 'node:http'
import { AuthError } from '../auth/service.ts'
import { auth } from '../auth/routes.ts'
import { db } from '../../core/db.ts'
import { handleOptions, sendJson } from '../../core/http.ts'
import { readSessionToken } from '../../core/session.ts'
import { createGamificationService } from './service.ts'

const gamification = createGamificationService(db)

export async function handleLeaderboardRequest(req: IncomingMessage, res: ServerResponse) {
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }
  return sendJson(res, 200, gamification.leaderboard())
}

export async function handleRewardsRequest(req: IncomingMessage, res: ServerResponse) {
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }
  try {
    const user = auth.requireUser(readSessionToken(req))
    return sendJson(
      res,
      200,
      gamification.rewardsForUser(user.id, user.username, user.points),
    )
  } catch (error) {
    if (error instanceof AuthError) return sendJson(res, error.status, { error: error.message })
    sendJson(res, 500, { error: 'Could not load rewards.' })
  }
}
