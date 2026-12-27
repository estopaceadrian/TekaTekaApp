import type { IncomingMessage, ServerResponse } from 'node:http'

export type SharedPin = {
  id: string
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
  imageUrl: string | null
}

export type NewPin = {
  title: string
  details: string
  lat: number
  lng: number
}

export const MAX_BODY_BYTES = 4096

const MAX_TITLE = 80
const MAX_DETAILS = 500

export class BodyTooLargeError extends Error {
  constructor(message = 'Pin details are too large.') {
    super(message)
    this.name = 'BodyTooLargeError'
  }
}

export function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.end(JSON.stringify(body))
}

export function readBody(
  req: IncomingMessage,
  maxBytes = MAX_BODY_BYTES,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (Number.isFinite(declared) && declared > maxBytes) {
      req.resume()
      reject(new BodyTooLargeError())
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
        fail(new BodyTooLargeError())
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', (error) => {
      fail(error)
    })
  })
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function parseNewPin(raw: string): NewPin | string {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    return 'Pin details must be valid JSON.'
  }

  if (!parsed || typeof parsed !== 'object') {
    return 'Pin details are missing.'
  }

  const input = parsed as Record<string, unknown>
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const details = typeof input.details === 'string' ? input.details.trim() : ''

  if (!title) return 'Add a title for the pin.'
  if (title.length > MAX_TITLE) return 'Keep the title under 80 characters.'
  if (!details) return 'Add details for the pin.'
  if (details.length > MAX_DETAILS) return 'Keep the details under 500 characters.'
  if (!isFiniteNumber(input.lat) || !isFiniteNumber(input.lng)) {
    return 'Place the pin on the map first.'
  }
  if (input.lat < 3.8 || input.lat > 21.7 || input.lng < 114 || input.lng > 127.2) {
    return 'Place the pin inside the Philippines map.'
  }

  return {
    title,
    details,
    lat: input.lat,
    lng: input.lng,
  }
}
