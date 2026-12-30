import type { IncomingMessage } from 'node:http'

const SESSION_RE = /(?:^|;\s*)session=([0-9a-f]{64})/i

export function readSessionToken(req: IncomingMessage): string {
  const header = req.headers.cookie
  if (!header) return ''
  const match = header.match(SESSION_RE)
  return match?.[1] ?? ''
}

export function sessionCookie(token: string): string {
  const maxAge = token ? 604_800 : 0
  const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : ''
  return `session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`
}