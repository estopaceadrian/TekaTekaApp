import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from './db.ts'
import { healthStatus } from './health.ts'

describe('healthStatus', () => {
  it('reports the database as ready', () => {
    const database = new DatabaseSync(':memory:')
    migrate(database)
    assert.deepEqual(healthStatus(database), { ok: true, db: true })
  })
})
