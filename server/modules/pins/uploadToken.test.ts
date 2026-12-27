import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  createUploadToken,
  hashUploadToken,
  uploadTokenMatches,
} from './uploadToken.ts'

describe('upload tokens', () => {
  it('accepts the creator token and rejects another value', () => {
    const token = createUploadToken()
    const hash = hashUploadToken(token)
    assert.equal(uploadTokenMatches(token, hash), true)
    assert.equal(uploadTokenMatches('other-token', hash), false)
    assert.equal(uploadTokenMatches(token, null), false)
  })
})
