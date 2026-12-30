import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { allowWrite, resetRateLimit } from './rateLimit.ts'

describe('allowWrite', () => {
  beforeEach(() => {
    resetRateLimit()
  })

  it('allows a small burst of pin saves', () => {
    for (let index = 0; index < 8; index += 1) {
      assert.equal(allowWrite('local'), true)
    }
  })

  it('blocks the next save in the same window', () => {
    for (let index = 0; index < 8; index += 1) {
      allowWrite('local')
    }
    assert.equal(allowWrite('local'), false)
  })

  it('keeps limits separate for each visitor', () => {
    for (let index = 0; index < 8; index += 1) {
      allowWrite('one')
    }
    assert.equal(allowWrite('two'), true)
  })

  it('refills one write after part of the window', () => {
    const start = 1_000_000
    for (let index = 0; index < 8; index += 1) {
      allowWrite('local', start)
    }
    assert.equal(allowWrite('local', start), false)
    assert.equal(allowWrite('local', start + 10 * 60 * 1000 / 8), true)
  })
})
