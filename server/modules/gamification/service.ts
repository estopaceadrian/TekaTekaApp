import type { DatabaseSync } from 'node:sqlite'
import {
  badgeById,
  badgesForStats,
  catalogForStats,
  type BadgeProgress,
  type UserBadge,
} from '../../../shared/gamification/badges.ts'
import {
  POINTS_PIN_CONFIRM,
  POINTS_PIN_CREATE,
  POINTS_PIN_PHOTO,
} from '../../../shared/gamification/points.ts'
import { manilaWeekWindow } from '../../../shared/gamification/weekWindow.ts'
import { createGamificationRepository } from './repository.ts'

export type { UserBadge }

export type LeaderboardRow = {
  rank: number
  username: string
  score: number
  pins: number
  photos: number
  confirms: number
}

export type LeaderboardView = {
  weekBucket: string
  resetsAt: string
  entries: LeaderboardRow[]
}

export type RewardsView = {
  points: number
  earnedCount: number
  totalCount: number
  badges: BadgeProgress[]
}

export function createGamificationService(database: DatabaseSync) {
  const repo = createGamificationRepository(database)

  function statsFor(userId: string, username: string, now: Date) {
    const activity = repo.userActivity(userId)
    const { bucket, startIso, endIso } = manilaWeekWindow(now)
    const leader = repo.topContributors(bucket, startIso, endIso, 1)[0]
    return {
      ...activity,
      isWeekLeader: leader?.username === username,
    }
  }

  function persistEarned(userId: string, username: string, now = new Date()) {
    const stats = statsFor(userId, username, now)
    const earnedAt = now.toISOString()
    for (const badge of badgesForStats(stats)) {
      repo.persistBadge(userId, badge.id, earnedAt)
    }
    return stats
  }

  return {
    awardPoints(userId: string, delta: number) {
      return repo.awardPoints(userId, delta)
    },

    syncBadges(userId: string, username: string, now = new Date()): UserBadge[] {
      persistEarned(userId, username, now)
      return repo
        .listBadges(userId)
        .map((row) => badgeById(row.badgeId))
        .filter((badge): badge is UserBadge => badge != null)
    },

    badgesForUser(userId: string, username: string, now = new Date()): UserBadge[] {
      return this.syncBadges(userId, username, now)
    },

    rewardsForUser(
      userId: string,
      username: string,
      points: number,
      now = new Date(),
    ): RewardsView {
      const stats = persistEarned(userId, username, now)
      const persisted = new Set(repo.listBadges(userId).map((row) => row.badgeId))
      const badges = catalogForStats(stats, persisted)
      return {
        points,
        earnedCount: badges.filter((badge) => badge.earned).length,
        totalCount: badges.length,
        badges,
      }
    },

    leaderboard(now = new Date(), limit = 10): LeaderboardView {
      const { bucket, startIso, endIso } = manilaWeekWindow(now)
      const rows = repo.topContributors(bucket, startIso, endIso, limit)
      return {
        weekBucket: bucket,
        resetsAt: endIso,
        entries: rows.map((row, index) => ({
          rank: index + 1,
          username: row.username,
          score:
            row.pins * POINTS_PIN_CREATE +
            row.photos * POINTS_PIN_PHOTO +
            row.confirms * POINTS_PIN_CONFIRM,
          pins: row.pins,
          photos: row.photos,
          confirms: row.confirms,
        })),
      }
    },
  }
}
