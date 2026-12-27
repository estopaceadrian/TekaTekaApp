import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { IncomingMessage } from 'node:http'
import { visitorKey } from './clientIp.ts'

function request(remoteAddress: string, headers: Record<string, string> = {}) {
  return {
    socket: { remoteAddress },
    headers,
  } as IncomingMessage
}

describe('visitorKey', () => {
  it('uses the socket address when proxy trust is off', () => {
    const previous = process.env.TRUST_PROXY
    delete process.env.TRUST_PROXY
    assert.equal(visitorKey(request('10.0.0.8', { 'x-real-ip': '203.0.113.9' })), '10.0.0.8')
    if (previous == null) delete process.env.TRUST_PROXY
    else process.env.TRUST_PROXY = previous
  })

  it('reads the proxy client IP header when trust is on', () => {
    const previousTrust = process.env.TRUST_PROXY
    const previousHeader = process.env.CLIENT_IP_HEADER
    process.env.TRUST_PROXY = '1'
    process.env.CLIENT_IP_HEADER = 'x-real-ip'
    assert.equal(
      visitorKey(request('10.0.0.8', { 'x-real-ip': '203.0.113.9' })),
      '203.0.113.9',
    )
    if (previousTrust == null) delete process.env.TRUST_PROXY
    else process.env.TRUST_PROXY = previousTrust
    if (previousHeader == null) delete process.env.CLIENT_IP_HEADER
    else process.env.CLIENT_IP_HEADER = previousHeader
  })
})
