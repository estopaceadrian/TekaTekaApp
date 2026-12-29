import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { createAuthService } from '../auth/service.ts'
import { createSocialService, SocialError } from './service.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  database.prepare(`
    INSERT INTO pins (id, title, details, lat, lng, created_at, category, comments_closed, hidden, author_id)
    VALUES ('open', 'Market', 'Open place note.', 14, 121, '2026-01-01T00:00:00.000Z', 'market', 0, 0, 'author'),
           ('closed', 'Old LTO note', 'Mentions lto for review.', 14, 121, '2026-01-01T00:00:00.000Z', 'other', 1, 0, 'author')
  `).run()
  database.prepare(`
    INSERT INTO users (id, username, password_hash, is_admin, points)
    VALUES ('author', 'author', 'x', 0, 0)
  `).run()
  const auth = createAuthService(database)
  const social = createSocialService(database)
  const token = auth.register('tester', 'password123')
  const user = auth.requireUser(token)
  return { social, user }
}

describe('social service', () => {
  it('rejects enforcement text in comments', () => {
    const { social, user } = setup()
    assert.throws(
      () => social.comment('open', user.id, 'Police checkpoint ahead', null),
      (error: SocialError) => error.message === 'Pins are for places and notes.',
    )
  })

  it('keeps one reply level', () => {
    const { social, user } = setup()
    const top = social.comment('open', user.id, 'Top comment', null)
    const reply = social.comment('open', user.id, 'Reply comment', top.id)
    assert.throws(
      () => social.comment('open', user.id, 'Too deep', reply.id),
      /only reply/,
    )
  })

  it('closes comments on review pins', () => {
    const { social, user } = setup()
    assert.throws(
      () => social.comment('closed', user.id, 'Hello', null),
      /closed/,
    )
  })

  it('toggles reactions', () => {
    const { social, user } = setup()
    assert.equal(social.react('pin', 'open', user.id, '👍').on, true)
    assert.equal(social.react('pin', 'open', user.id, '👍').on, false)
  })

  it('confirms pins for points even when comments are closed', () => {
    const { social, user } = setup()
  const now = new Date('2025-12-30T00:00:00.000Z')
    const here = { lat: 14, lng: 121 }
    const result = social.confirm('closed', user.id, here, now)
    assert.equal(result.pointsEarned, 2)
    assert.equal(result.mine, true)
    assert.equal(result.count, 1)
    assert.throws(() => social.confirm('closed', user.id, here, now), /already confirmed/)
    assert.throws(
      () => social.confirm('open', user.id, { lat: 16.06, lng: 120.35 }),
      /current area/,
    )
  })

  it('blocks confirming your own pin', () => {
    const database = new DatabaseSync(':memory:')
    migrate(database)
    const social = createSocialService(database)
    database.prepare(`
      INSERT INTO users (id, username, password_hash, is_admin, points)
      VALUES ('me', 'me', 'x', 0, 0)
    `).run()
    database.prepare(`
      INSERT INTO pins (id, title, details, lat, lng, created_at, category, comments_closed, hidden, author_id)
      VALUES ('mine', 'Mine', 'My pin', 14, 121, '2026-01-01T00:00:00.000Z', 'other', 0, 0, 'me')
    `).run()
    assert.throws(() => social.confirm('mine', 'me', { lat: 14, lng: 121 }), /own pin/)
  })
})