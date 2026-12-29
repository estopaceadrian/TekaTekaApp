import { randomUUID } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import { POINTS_PIN_CONFIRM } from '../../../shared/gamification/points.ts'
import { distanceKm } from '../../core/geo.ts'
import { manilaWeekBucket } from '../../../shared/gamification/weekBucket.ts'
import { createGamificationRepository } from '../gamification/repository.ts'
import { createGamificationService } from '../gamification/service.ts'
import { createPinsRepository } from '../pins/repository.ts'
import { isBlockedSocialText } from '../pins/validation.ts'
import { createSocialRepository } from './repository.ts'
import { REACTION_EMOJIS, type CommentView } from './types.ts'

export class SocialError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const PAGE_SIZE = 50

function buildThread(
  rows: Array<{
    id: string
    parentId: string | null
    authorUsername: string
    body: string
    createdAt: string
  }>,
): CommentView[] {
  const byParent = new Map<string | null, CommentView[]>()
  for (const row of rows) {
    const item: CommentView = {
      id: row.id,
      parentId: row.parentId,
      authorUsername: row.authorUsername,
      body: row.body,
      createdAt: row.createdAt,
      replies: [],
    }
    const bucket = byParent.get(row.parentId) ?? []
    bucket.push(item)
    byParent.set(row.parentId, bucket)
  }
  const roots = byParent.get(null) ?? []
  for (const root of roots) {
    root.replies = byParent.get(root.id) ?? []
  }
  return roots
}

export function createSocialService(database: DatabaseSync) {
  const repo = createSocialRepository(database)
  const pins = createPinsRepository(database)
  const gamification = createGamificationRepository(database)
  const rewards = createGamificationService(database)

  function requireOpenPin(pinId: string) {
    if (!repo.pinOpen(pinId)) {
      throw new SocialError(403, 'Comments and reactions are closed on this pin.')
    }
  }

  return {
    comments(pinId: string, offset = 0) {
      requireOpenPin(pinId)
      const safeOffset = Math.max(0, Math.floor(offset))
      const rows = repo.listComments(pinId, PAGE_SIZE + 1, safeOffset)
      const hasMore = rows.length > PAGE_SIZE
      const slice = rows.slice(0, PAGE_SIZE)
      return { items: buildThread(slice), hasMore, nextOffset: hasMore ? safeOffset + PAGE_SIZE : null }
    },

    comment(pinId: string, authorId: string, body: string, parentId: string | null) {
      requireOpenPin(pinId)
      const text = body.trim()
      if (!text || text.length > 500) {
        throw new SocialError(400, 'Write 1 to 500 characters.')
      }
      if (isBlockedSocialText(text)) {
        throw new SocialError(400, 'Pins are for places and notes.')
      }
      if (parentId) {
        const parent = repo.comment(parentId)
        if (!parent || parent.pinId !== pinId || parent.parentId || parent.hidden === 1) {
          throw new SocialError(400, 'You can only reply to a comment on this pin.')
        }
      }
      const id = randomUUID()
      repo.addComment(id, pinId, parentId, authorId, text, new Date().toISOString())
      return { id }
    },

    reactions(targetType: 'pin' | 'comment', targetId: string, userId: string | null) {
      if (targetType === 'pin') requireOpenPin(targetId)
      return repo.reactionCounts(targetType, targetId, userId)
    },

    react(targetType: 'pin' | 'comment', targetId: string, userId: string, emoji: string) {
      if (targetType === 'pin') requireOpenPin(targetId)
      if (!(REACTION_EMOJIS as readonly string[]).includes(emoji)) {
        throw new SocialError(400, 'Unknown reaction.')
      }
      const on = repo.toggleReaction(userId, targetType, targetId, emoji)
      return { on }
    },

    report(
      reporterId: string,
      input: { pinId?: string; commentId?: string; reason: string },
    ) {
      const reason = input.reason.trim()
      if (!reason || reason.length > 500) {
        throw new SocialError(400, 'Write a short reason.')
      }
      const pinId = input.pinId ?? null
      const commentId = input.commentId ?? null
      if (Boolean(pinId) === Boolean(commentId)) {
        throw new SocialError(400, 'Report a pin or a comment.')
      }
      repo.addReport(randomUUID(), reporterId, pinId, commentId, reason, new Date().toISOString())
      return { ok: true }
    },

    hideComment(commentId: string) {
      repo.hideComment(commentId)
    },

    confirmations(pinId: string, userId: string | null, now = new Date()) {
      const pin = repo.pinForConfirm(pinId)
      if (!pin) throw new SocialError(404, 'Pin not found.')
      const weekBucket = manilaWeekBucket(now)
      return gamification.confirmationStats(pinId, weekBucket, userId)
    },

    confirm(
      pinId: string,
      userId: string,
      visitor: { lat: number; lng: number },
      now = new Date(),
    ) {
      const pin = repo.pinForConfirm(pinId)
      if (!pin) throw new SocialError(404, 'Pin not found.')
      if (pin.authorId === userId) {
        throw new SocialError(400, 'You cannot confirm your own pin.')
      }
      if (
        !Number.isFinite(visitor.lat) ||
        !Number.isFinite(visitor.lng) ||
        distanceKm(visitor, pin) > 20
      ) {
        throw new SocialError(400, 'Confirm a pin in your current area.')
      }
      const weekBucket = manilaWeekBucket(now)
      const existing = gamification.confirmationStats(pinId, weekBucket, userId)
      if (existing.mine) {
        throw new SocialError(409, 'You already confirmed this pin this week.')
      }
      const createdAt = now.toISOString()
      try {
        gamification.confirmPin(pinId, userId, weekBucket, createdAt)
      } catch (error) {
        if (error instanceof Error && /UNIQUE/.test(error.message)) {
          throw new SocialError(409, 'You already confirmed this pin this week.')
        }
        throw error
      }
      const points = gamification.awardPoints(userId, POINTS_PIN_CONFIRM)
      const username = (
        database.prepare(`SELECT username FROM users WHERE id = ?`).get(userId) as
          | { username: string }
          | undefined
      )?.username
      if (username) rewards.syncBadges(userId, username, now)
      const stats = gamification.confirmationStats(pinId, weekBucket, userId)
      return {
        ...stats,
        pointsEarned: POINTS_PIN_CONFIRM,
        points,
      }
    },

    votes(pinId: string, userId: string | null) {
      const pin = pins.getVoteTarget(pinId)
      if (!pin || pin.hidden === 1) throw new SocialError(404, 'Pin not found.')
      return {
        score: pin.score,
        ...repo.voteStats(pinId, userId),
      }
    },

    vote(pinId: string, userId: string, value: number, now = new Date()) {
      if (value !== 1 && value !== -1) {
        throw new SocialError(400, 'Vote up or down.')
      }
      const pin = pins.getVoteTarget(pinId)
      if (!pin || pin.hidden === 1) throw new SocialError(404, 'Pin not found.')
      if (pin.authorId === userId) {
        throw new SocialError(400, 'You cannot vote on your own pin.')
      }

      database.exec('BEGIN IMMEDIATE')
      try {
        const latest = pins.getVoteTarget(pinId)
        if (!latest || latest.hidden === 1) throw new SocialError(404, 'Pin not found.')
        const existing = repo.voteFor(pinId, userId)
        let delta = value
        let mine = value
        if (existing === value) {
          repo.clearVote(pinId, userId)
          delta = -value
          mine = 0
        } else {
          repo.setVote(pinId, userId, value, now.toISOString())
          delta = existing == null ? value : value - existing
        }

        const score = latest.score + delta
        pins.setScore(pinId, score)
        const removed = score <= 0
        if (removed) {
          pins.hide(pinId)
          pins.addChangelog(latest, 'votes', now.toISOString())
        }

        const stats = repo.voteStats(pinId, userId)
        database.exec('COMMIT')
        return {
          score,
          up: stats.up,
          down: stats.down,
          mine,
          removed,
        }
      } catch (error) {
        database.exec('ROLLBACK')
        throw error
      }
    },
  }
}

export type SocialService = ReturnType<typeof createSocialService>