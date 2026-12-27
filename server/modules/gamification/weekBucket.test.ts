import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { manilaWeekBucket } from '../../../shared/gamification/weekBucket.ts'

describe('manilaWeekBucket', () => {
  it('uses the previous Tuesday before 6 AM on Tuesday', () => {
    const bucket = manilaWeekBucket(new Date('2025-12-29T20:00:00.000Z'))
    assert.equal(bucket, '2025-12-23')
  })

  it('rolls to the current Tuesday after 6 AM on Tuesday', () => {
    const bucket = manilaWeekBucket(new Date('2025-12-30T00:00:00.000Z'))
    assert.equal(bucket, '2025-12-30')
  })
})