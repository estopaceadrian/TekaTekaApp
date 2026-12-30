import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createTtlCache } from './cache.ts'

describe('createTtlCache', () => {
  it('returns a stored value before it expires', () => {
    const cache = createTtlCache<string>(1000)
    cache.set('area', 'pins', 0)
    assert.equal(cache.get('area', 500), 'pins')
  })

  it('drops a value after the ttl', () => {
    const cache = createTtlCache<string>(1000)
    cache.set('area', 'pins', 0)
    assert.equal(cache.get('area', 1000), undefined)
  })

  it('clears every key', () => {
    const cache = createTtlCache<string>(1000)
    cache.set('one', 'a', 0)
    cache.set('two', 'b', 0)
    cache.clear()
    assert.equal(cache.get('one', 1), undefined)
    assert.equal(cache.get('two', 1), undefined)
  })
})
