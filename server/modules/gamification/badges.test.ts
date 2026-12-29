import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { BADGE_CATALOG, badgesForStats } from '../../../shared/gamification/badges.ts'
import { migrate } from '../../core/db.ts'
import { createGamificationService } from './service.ts'

describe('badgesForStats', () => {
  it('lists 20 EXP badges', () => {
    assert.equal(BADGE_CATALOG.length, 20)
  })

  it('unlocks badges from EXP thresholds', () => {
    const ids = badgesForStats({ exp: 25 }).map((badge) => badge.id)
    assert.deepEqual(ids, ['pathfinder', 'street_scout'])
    assert.equal(badgesForStats({ exp: 9 }).length, 0)
    assert.equal(badgesForStats({ exp: 1000 }).length, 20)
  })
})

describe('badgesForUser', () => {
  it('persists EXP badges from the user score', () => {
    const database = new DatabaseSync(':memory:')
    migrate(database)
    database.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, points)
      VALUES ('u1', 'scout', 'x', 0, 40)
    `).run()

    const service = createGamificationService(database)
    const badges = service.badgesForUser('u1', 'scout')
    assert.deepEqual(
      badges.map((badge) => badge.id),
      ['pathfinder', 'street_scout', 'barangay_walker'],
    )

    database.prepare(`UPDATE users SET points = 10 WHERE id = 'u1'`).run()
    const kept = service.badgesForUser('u1', 'scout')
    assert.equal(kept.length, 3)

    const rewards = service.rewardsForUser('u1', 'scout', 10)
    assert.equal(rewards.totalCount, 20)
    assert.equal(rewards.badges.find((badge) => badge.id === 'pathfinder')?.earned, true)
    assert.equal(rewards.badges.find((badge) => badge.id === 'local_guide')?.earned, false)
    assert.equal(rewards.badges.find((badge) => badge.id === 'local_guide')?.hint, '10 of 60 EXP')
    assert.equal(rewards.badges.find((badge) => badge.id === 'pathfinder')?.group, 'Trail')
  })
})
