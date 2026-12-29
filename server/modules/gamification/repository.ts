import type { DatabaseSync } from 'node:sqlite'

export function createGamificationRepository(database: DatabaseSync) {
  const addPoints = database.prepare(`
    UPDATE users SET points = points + ? WHERE id = ?
  `)
  const pointsFor = database.prepare(`SELECT points FROM users WHERE id = ?`)
  const insertConfirm = database.prepare(`
    INSERT INTO pin_confirmations (pin_id, user_id, week_bucket, created_at)
    VALUES (?, ?, ?, ?)
  `)
  const confirmCount = database.prepare(`
    SELECT COUNT(*) AS count
    FROM pin_confirmations
    WHERE pin_id = ? AND week_bucket = ?
  `)
  const lastConfirm = database.prepare(`
    SELECT MAX(created_at) AS lastAt
    FROM pin_confirmations
    WHERE pin_id = ?
  `)
  const myConfirm = database.prepare(`
    SELECT 1 AS ok
    FROM pin_confirmations
    WHERE pin_id = ? AND user_id = ? AND week_bucket = ?
  `)
  const userActivity = database.prepare(`
    SELECT
      (SELECT COUNT(*) FROM pins p WHERE p.author_id = ? AND p.hidden = 0) AS pins,
      (SELECT COUNT(*) FROM pins p WHERE p.author_id = ? AND p.hidden = 0 AND p.image_name IS NOT NULL) AS pinsWithPhoto,
      (SELECT COUNT(*) FROM pin_confirmations c WHERE c.user_id = ?) AS confirms
  `)
  const listBadges = database.prepare(`
    SELECT badge_id AS badgeId, earned_at AS earnedAt
    FROM user_badges
    WHERE user_id = ?
    ORDER BY earned_at ASC, badge_id ASC
  `)
  const insertBadge = database.prepare(`
    INSERT OR IGNORE INTO user_badges (user_id, badge_id, earned_at)
    VALUES (?, ?, ?)
  `)

  const topContributors = database.prepare(`
    WITH confirms AS (
      SELECT user_id, COUNT(*) AS confirms
      FROM pin_confirmations
      WHERE week_bucket = ?
      GROUP BY user_id
    ),
    creates AS (
      SELECT
        author_id AS user_id,
        COUNT(*) AS pins,
        SUM(CASE WHEN image_name IS NOT NULL THEN 1 ELSE 0 END) AS photos
      FROM pins
      WHERE hidden = 0
        AND author_id IS NOT NULL
        AND created_at >= ?
        AND created_at < ?
      GROUP BY author_id
    )
    SELECT
      u.username AS username,
      COALESCE(c.confirms, 0) AS confirms,
      COALESCE(p.pins, 0) AS pins,
      COALESCE(p.photos, 0) AS photos
    FROM users u
    LEFT JOIN confirms c ON c.user_id = u.id
    LEFT JOIN creates p ON p.user_id = u.id
    WHERE COALESCE(c.confirms, 0) + COALESCE(p.pins, 0) > 0
    ORDER BY
      COALESCE(c.confirms, 0) * 2 + COALESCE(p.pins, 0) * 10 + COALESCE(p.photos, 0) * 5 DESC,
      u.username ASC
    LIMIT ?
  `)

  return {
    awardPoints(userId: string, delta: number): number {
      addPoints.run(delta, userId)
      return this.pointsFor(userId)
    },

    pointsFor(userId: string): number {
      const row = pointsFor.get(userId) as { points: number } | undefined
      return row?.points ?? 0
    },

    confirmPin(pinId: string, userId: string, weekBucket: string, createdAt: string) {
      insertConfirm.run(pinId, userId, weekBucket, createdAt)
    },

    confirmationStats(pinId: string, weekBucket: string, userId: string | null) {
      const row = confirmCount.get(pinId, weekBucket) as { count: number }
      const last = lastConfirm.get(pinId) as { lastAt: string | null }
      const mine =
        userId != null && myConfirm.get(pinId, userId, weekBucket) != null
      return {
        count: row.count,
        lastAt: last.lastAt,
        mine,
      }
    },

    topContributors(
      weekBucket: string,
      startIso: string,
      endIso: string,
      limit: number,
    ) {
      return topContributors.all(weekBucket, startIso, endIso, limit) as Array<{
        username: string
        confirms: number
        pins: number
        photos: number
      }>
    },

    listBadges(userId: string) {
      return listBadges.all(userId) as Array<{ badgeId: string; earnedAt: string }>
    },

    persistBadge(userId: string, badgeId: string, earnedAt: string) {
      insertBadge.run(userId, badgeId, earnedAt)
    },

    userActivity(userId: string) {
      const row = userActivity.get(userId, userId, userId) as {
        pins: number
        pinsWithPhoto: number
        confirms: number
      }
      return {
        pins: row.pins,
        pinsWithPhoto: row.pinsWithPhoto,
        confirms: row.confirms,
      }
    },
  }
}

export type GamificationRepository = ReturnType<typeof createGamificationRepository>