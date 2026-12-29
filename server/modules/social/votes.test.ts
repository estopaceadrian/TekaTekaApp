import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { createAuthService } from '../auth/service.ts'
import { createPinsRepository } from '../pins/repository.ts'
import { createSocialService, SocialError } from './service.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  database.prepare(`
    INSERT INTO users (id, username, password_hash, is_admin, points)
    VALUES ('author', 'author', 'x', 0, 0)
  `).run()
  database.prepare(`
    INSERT INTO pins (id, title, details, lat, lng, created_at, category, comments_closed, hidden, author_id, score)
    VALUES ('open', 'Market', 'Open place note.', 14, 121, '2026-01-01T00:00:00.000Z', 'market', 0, 0, 'author', 3)
  `).run()
  const auth = createAuthService(database)
  const social = createSocialService(database)
  const pins = createPinsRepository(database)
  const voters = ['one', 'two', 'three'].map((name) => {
    const token = auth.register(name, 'password123')
    return auth.requireUser(token)
  })
  return { social, pins, voters, database }
}

describe('pin votes', () => {
  it('lets a visitor downvote and lowers the pin score', () => {
    const { social, voters } = setup()
    const result = social.vote('open', voters[0].id, -1)
    assert.equal(result.score, 2)
    assert.equal(result.mine, -1)
    assert.equal(result.down, 1)
    assert.equal(result.removed, false)
  })

  it('blocks voting on your own pin', () => {
    const { social } = setup()
    assert.throws(
      () => social.vote('open', 'author', -1),
      (error: SocialError) => error.message === 'You cannot vote on your own pin.',
    )
  })

  it('hides the pin and writes a changelog when the score reaches 0', () => {
    const { social, pins, voters } = setup()
    social.vote('open', voters[0].id, -1)
    social.vote('open', voters[1].id, -1)
    const result = social.vote('open', voters[2].id, -1)
    assert.equal(result.score, 0)
    assert.equal(result.removed, true)
    assert.equal(pins.getById('open'), null)
    const changelog = pins.listChangelog({ lat: 14, lng: 121, radiusKm: 20 })
    assert.equal(changelog.length, 1)
    assert.equal(changelog[0]?.title, 'Market')
    assert.equal(changelog[0]?.reason, 'votes')
  })

  it('lets a voter switch from up to down', () => {
    const { social, voters } = setup()
    social.vote('open', voters[0].id, 1)
    const result = social.vote('open', voters[0].id, -1)
    assert.equal(result.score, 2)
    assert.equal(result.mine, -1)
    assert.equal(result.up, 0)
    assert.equal(result.down, 1)
  })
})
