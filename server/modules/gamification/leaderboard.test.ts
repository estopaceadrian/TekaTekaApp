import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { createGamificationService } from './service.ts'

describe('leaderboard', () => {
  it('ranks weekly pins and confirmations', () => {
    const database = new DatabaseSync(':memory:')
    migrate(database)
    database.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, points)
      VALUES ('a', 'alpha', 'x', 0, 0), ('b', 'beta', 'x', 0, 0)
    `).run()
    const now = new Date('2025-12-30T01:00:00.000Z')
    const weekBucket = '2025-12-30'
    database.prepare(`
      INSERT INTO pins (id, title, details, lat, lng, created_at, category, comments_closed, hidden, author_id)
      VALUES ('p1', 'One', 'Note', 14, 121, ?, 'other', 0, 0, 'a'),
             ('p2', 'Two', 'Note', 14.001, 121, ?, 'other', 0, 0, 'a')
    `).run(now.toISOString(), now.toISOString())
    database.prepare(`
      INSERT INTO pin_confirmations (pin_id, user_id, week_bucket, created_at)
      VALUES ('p1', 'b', ?, ?)
    `).run(weekBucket, now.toISOString())

    const service = createGamificationService(database)
    const board = service.leaderboard(now)
    assert.equal(board.entries[0]?.username, 'alpha')
    assert.equal(board.entries[0]?.score, 20)
    assert.equal(board.entries[1]?.username, 'beta')
    assert.equal(board.entries[1]?.score, 2)
  })
})