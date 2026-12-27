import type { IncomingMessage, ServerResponse } from 'node:http'

export const MAX_BODY_BYTES = 4096

export class BodyTooLargeError extends Error {
  constructor(message = 'Pin details are too large.') {
    super(message)
    this.name = 'BodyTooLargeError'
  }
}

export function allowCors(res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Pin-Upload-Token, Cookie')
}

export function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  allowCors(res)
  res.end(JSON.stringify(body))
}

export function readBody(
  req: IncomingMessage,
  maxBytes = MAX_BODY_BYTES,
  tooLargeMessage = 'Pin details are too large.',
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (Number.isFinite(declared) && declared > maxBytes) {
      req.resume()
      reject(new BodyTooLargeError(tooLargeMessage))
      return
    }

    const chunks: Buffer[] = []
    let size = 0
    let settled = false

    const fail = (error: Error) => {
      if (settled) return
      settled = true
      reject(error)
    }

    req.on('data', (chunk: Buffer) => {
      size += chunk.length
      if (size > maxBytes) {
        req.destroy()
        fail(new BodyTooLargeError(tooLargeMessage))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks))
    })
    req.on('error', (error) => {
      fail(error)
    })
  })
}

export async function readTextBody(
  req: IncomingMessage,
  maxBytes = MAX_BODY_BYTES,
): Promise<string> {
  const bytes = await readBody(req, maxBytes)
  return bytes.toString('utf8')
}

export function requestPath(url: string): string {
  return url.split('?')[0] ?? '/'
}

export function handleOptions(req: IncomingMessage, res: ServerResponse): boolean {
  if (req.method !== 'OPTIONS') return false
  res.statusCode = 204
  allowCors(res)
  res.end()
  return true
}
