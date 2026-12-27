import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { badgesForStats } from '../../../shared/gamification/badges.ts'
import { migrate } from '../../core/db.ts'
import { createGamificationService } from './service.ts'

describe('badgesForStats', () => {
  it('unlocks milestones from counts', () => {
    const ids = badgesForStats({
      pins: 5,
      pinsWithPhoto: 0,
      confirms: 1,
      isWeekLeader: false,
    }).map((badge) => badge.id)
    assert.ok(ids.includes('map_contributor'))
    assert.ok(ids.includes('first_confirm'))
  })
})

describe('badgesForUser', () => {
  it('returns week leader when user tops the board', () => {
    const database = new DatabaseSync(':memory:')
    migrate(database)
    database.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, points)
      VALUES ('u1', 'leader', 'x', 0, 0)
    `).run()
    const now = new Date('2025-12-30T01:00:00.000Z')
    database.prepare(`
      INSERT INTO pins (id, title, details, lat, lng, created_at, category, comments_closed, hidden, author_id)
      VALUES ('p1', 'Spot', 'Note', 14, 121, ?, 'other', 0, 0, 'u1')
    `).run(now.toISOString())

    const service = createGamificationService(database)
    const badges = service.badgesForUser('u1', 'leader', now)
    assert.ok(badges.some((badge) => badge.id === 'week_leader'))
  })
})