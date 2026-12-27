import type { IncomingMessage, ServerResponse } from 'node:http'
import { db } from '../../core/db.ts'
import { handleOptions, sendJson } from '../../core/http.ts'
import { createGamificationService } from './service.ts'

const gamification = createGamificationService(db)

export async function handleLeaderboardRequest(req: IncomingMessage, res: ServerResponse) {
  if (handleOptions(req, res)) return
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed.' })
  }
  return sendJson(res, 200, gamification.leaderboard())
}