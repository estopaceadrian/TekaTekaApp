import type { DatabaseSync } from 'node:sqlite'
import { badgesForStats, type UserBadge } from '../../../shared/gamification/badges.ts'
import {
  POINTS_PIN_CONFIRM,
  POINTS_PIN_CREATE,
} from '../../../shared/gamification/points.ts'
import { manilaWeekWindow } from '../../../shared/gamification/weekWindow.ts'
import { createGamificationRepository } from './repository.ts'

export type { UserBadge }

export type LeaderboardRow = {
  rank: number
  username: string
  score: number
  pins: number
  confirms: number
}

export type LeaderboardView = {
  weekBucket: string
  resetsAt: string
  entries: LeaderboardRow[]
}

export function createGamificationService(database: DatabaseSync) {
  const repo = createGamificationRepository(database)

  return {
    badgesForUser(userId: string, username: string, now = new Date()): UserBadge[] {
      const activity = repo.userActivity(userId)
      const { bucket, startIso, endIso } = manilaWeekWindow(now)
      const leader = repo.topContributors(bucket, startIso, endIso, 1)[0]
      const isWeekLeader = leader?.username === username
      return badgesForStats({ ...activity, isWeekLeader })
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
            row.pins * POINTS_PIN_CREATE + row.confirms * POINTS_PIN_CONFIRM,
          pins: row.pins,
          confirms: row.confirms,
        })),
      }
    },
  }
}