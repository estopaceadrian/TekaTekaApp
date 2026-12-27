import type { IncomingMessage } from 'node:http'

export function visitorKey(req: IncomingMessage): string {
  if (process.env.TRUST_PROXY === '1') {
    const headerName = (process.env.CLIENT_IP_HEADER ?? 'x-real-ip').toLowerCase()
    const value = req.headers[headerName]
    const raw = Array.isArray(value) ? value[0] : value
    const ip = raw?.split(',')[0]?.trim()
    if (ip) return ip
  }

  return req.socket.remoteAddress ?? 'unknown'
}
