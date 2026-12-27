import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

export function createUploadToken(): string {
  return randomBytes(32).toString('hex')
}

export function hashUploadToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export function uploadTokenMatches(token: string, hash: string | null): boolean {
  if (!hash || !token) return false
  const actual = Buffer.from(hashUploadToken(token), 'hex')
  const expected = Buffer.from(hash, 'hex')
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function readUploadToken(header: string | string[] | undefined): string {
  const value = Array.isArray(header) ? header[0] : header
  return value?.trim() ?? ''
}
