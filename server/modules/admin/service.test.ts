import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from '../../core/db.ts'
import { AuthError, createAuthService } from '../auth/service.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  const auth = createAuthService(database)
  const userToken = auth.register('visitor', 'password123')
  process.env.ADMIN_USERNAME = 'admin'
  const adminToken = auth.register('admin', 'password123')
  delete process.env.ADMIN_USERNAME
  return { auth, userToken, adminToken }
}

describe('admin permissions', () => {
  it('allows only admin users', () => {
    const { auth, userToken, adminToken } = setup()
    assert.throws(() => auth.requireAdmin(userToken), (error: AuthError) => error.status === 403)
    assert.equal(auth.requireAdmin(adminToken).username, 'admin')
  })
})