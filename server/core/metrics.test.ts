import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { beginRequest, endRequest, metricsSnapshot, resetMetrics } from './metrics.ts'

describe('metricsSnapshot', () => {
  beforeEach(() => {
    resetMetrics()
  })

  it('counts traffic, errors, and p99 latency', () => {
    beginRequest()
    endRequest(200, 20)
    beginRequest()
    endRequest(200, 40)
    beginRequest()
    endRequest(500, 80)
    const snapshot = metricsSnapshot()
    assert.equal(snapshot.traffic, 3)
    assert.equal(snapshot.errors, 1)
    assert.equal(snapshot.latencyMs.p99, 80)
    assert.equal(snapshot.saturation, 0)
  })
})
