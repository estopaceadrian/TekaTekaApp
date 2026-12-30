import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import { migrate } from './db.ts'
import { createIdempotencyStore, fingerprintBody, runIdempotent } from './idempotency.ts'

function setup() {
  const database = new DatabaseSync(':memory:')
  migrate(database)
  return createIdempotencyStore(database)
}

describe('runIdempotent', () => {
  it('returns the first answer when the same key arrives again', () => {
    const store = setup()
    let runs = 0
    const input = {
      actorId: 'user-1',
      route: 'POST /api/pins/open/votes',
      key: 'vote-key-1',
      fingerprint: fingerprintBody('{"value":1}'),
      work: () => {
        runs += 1
        return { status: 200, body: { score: 4, mine: 1 } }
      },
    }

    const first = runIdempotent(store, input)
    const second = runIdempotent(store, input)
    assert.equal(runs, 1)
    assert.equal(first.replayed, false)
    assert.equal(second.replayed, true)
    assert.deepEqual(second.body, { score: 4, mine: 1 })
  })

  it('rejects the same key with a different body', () => {
    const store = setup()
    runIdempotent(store, {
      actorId: 'user-1',
      route: 'POST /api/pins/open/votes',
      key: 'vote-key-1',
      fingerprint: fingerprintBody('{"value":1}'),
      work: () => ({ status: 200, body: { score: 4 } }),
    })
    const mismatch = runIdempotent(store, {
      actorId: 'user-1',
      route: 'POST /api/pins/open/votes',
      key: 'vote-key-1',
      fingerprint: fingerprintBody('{"value":-1}'),
      work: () => ({ status: 200, body: { score: 2 } }),
    })
    assert.equal(mismatch.status, 409)
  })

  it('runs the work again when no key is sent', () => {
    const store = setup()
    let runs = 0
    const work = () => {
      runs += 1
      return { status: 200, body: { ok: true } }
    }
    runIdempotent(store, {
      actorId: 'user-1',
      route: 'POST /api/pins',
      key: null,
      fingerprint: fingerprintBody('{}'),
      work,
    })
    runIdempotent(store, {
      actorId: 'user-1',
      route: 'POST /api/pins',
      key: null,
      fingerprint: fingerprintBody('{}'),
      work,
    })
    assert.equal(runs, 2)
  })
})
