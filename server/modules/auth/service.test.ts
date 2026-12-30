import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { resetRateLimit } from '../../core/rateLimit.ts'
import { AuthError, createAuthService } from './service.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  return createAuthService(database)
}

describe('auth service', () => {
  beforeEach(() => {
    resetRateLimit()
  })

  it('registers and returns a session user', () => {
    const auth = setup()
    const token = auth.register('tester', 'password123')
    const user = auth.userForToken(token)
    assert.deepEqual(user, {
      id: user?.id,
      username: 'tester',
      isAdmin: false,
      points: 0,
      badges: [],
    })
  })

  it('requires login for protected actions', () => {
    const auth = setup()
    assert.throws(() => auth.requireUser(''), (error: AuthError) => {
      assert.equal(error.status, 401)
      return true
    })
  })

  it('logs in with the hashed password', () => {
    const auth = setup()
    auth.register('mapper', 'password123')
    const token = auth.login('mapper', 'password123')
    assert.equal(auth.userForToken(token)?.username, 'mapper')
    assert.throws(
      () => auth.login('mapper', 'wrong-password'),
      (error: AuthError) => error.status === 401,
    )
  })
})