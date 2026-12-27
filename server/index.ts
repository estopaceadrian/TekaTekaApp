import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import path from 'node:path'
import { getPin, insertPin, listPins, setPinImage } from './db.ts'
import { parseAreaQuery } from './geo.ts'
import { allowWrite } from './rateLimit.ts'
import {
  contentTypeForImage,
  detectImage,
  readImageBody,
  readPinImage,
  savePinImage,
} from './images.ts'
import {
  BodyTooLargeError,
  parseNewPin,
  readBody,
  sendJson,
} from './pins.ts'

const PORT = Number(process.env.PORT ?? 8787)
const SERVE_STATIC = process.env.SERVE_STATIC === '1'
const DIST_DIR = path.resolve('dist')

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

function allowCors(res: ServerResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

async function handlePinsRequest(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    allowCors(res)
    res.end()
    return
  }

  if (req.method === 'GET') {
    const area = parseAreaQuery(req.url ?? '/')
    if (typeof area === 'string') {
      sendJson(res, 400, { error: area })
      return
    }
    sendJson(res, 200, listPins(area))
    return
  }

  if (req.method === 'POST') {
    let raw: string
    try {
      raw = await readBody(req)
    } catch (error) {
      if (error instanceof BodyTooLargeError) {
        sendJson(res, 413, { error: error.message })
        return
      }
      throw error
    }

    const parsed = parseNewPin(raw)
    if (typeof parsed === 'string') {
      sendJson(res, 400, { error: parsed })
      return
    }

    const visitor = req.socket.remoteAddress ?? 'unknown'
    if (!allowWrite(visitor)) {
      sendJson(res, 429, { error: 'Too many pins saved. Try again in a few minutes.' })
      return
    }

    sendJson(res, 201, insertPin(parsed))
    return
  }

  sendJson(res, 405, { error: 'Use GET or POST for pins.' })
}

async function handlePinImageUpload(
  req: IncomingMessage,
  res: ServerResponse,
  pinId: string,
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    allowCors(res)
    res.end()
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST to add a pin image.' })
    return
  }

  if (!getPin(pinId)) {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }

  let bytes: Buffer
  try {
    bytes = await readImageBody(req)
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      sendJson(res, 413, { error: error.message })
      return
    }
    throw error
  }

  const kind = detectImage(bytes)
  if (!kind) {
    sendJson(res, 400, { error: 'Use a JPEG, PNG, or WebP image.' })
    return
  }

  const imageName = savePinImage(pinId, bytes, kind)
  const pin = setPinImage(pinId, imageName)
  if (!pin) {
    sendJson(res, 404, { error: 'Pin not found.' })
    return
  }

  sendJson(res, 200, pin)
}

async function handlePinImageRead(
  req: IncomingMessage,
  res: ServerResponse,
  imageName: string,
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    allowCors(res)
    res.end()
    return
  }

  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Use GET to load a pin image.' })
    return
  }

  const bytes = await readPinImage(imageName)
  if (!bytes) {
    sendJson(res, 404, { error: 'Image not found.' })
    return
  }

  res.statusCode = 200
  allowCors(res)
  res.setHeader('Content-Type', contentTypeForImage(imageName))
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  res.end(bytes)
}

function safeDistPath(urlPath: string): string | null {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/')
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '')
  const resolved = path.resolve(DIST_DIR, relative)
  if (resolved !== DIST_DIR && !resolved.startsWith(`${DIST_DIR}${path.sep}`)) {
    return null
  }
  return resolved
}

async function serveStatic(req: IncomingMessage, res: ServerResponse) {
  const requested = safeDistPath(req.url ?? '/')
  if (!requested) {
    res.statusCode = 400
    res.end('Bad request')
    return
  }

  const candidates = [requested, path.join(DIST_DIR, 'index.html')]
  for (const filePath of candidates) {
    try {
      const info = await stat(filePath)
      if (!info.isFile()) continue
      res.statusCode = 200
      res.setHeader(
        'Content-Type',
        CONTENT_TYPES[path.extname(filePath)] ?? 'application/octet-stream',
      )
      createReadStream(filePath).pipe(res)
      return
    } catch {
      // Try the next candidate, then fall through to 404.
    }
  }

  res.statusCode = 404
  res.end('Not found')
}

function requestPath(url: string): string {
  return url.split('?')[0] ?? '/'
}

const server = createServer((req, res) => {
  const url = requestPath(req.url ?? '/')

  if (url === '/api/pins') {
    void handlePinsRequest(req, res).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Could not save or load pins.' })
      }
    })
    return
  }

  const imageUpload = url.match(/^\/api\/pins\/([0-9a-f-]{36})\/image$/)
  if (imageUpload) {
    void handlePinImageUpload(req, res, imageUpload[1]).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Could not save the pin image.' })
      }
    })
    return
  }

  const imageRead = url.match(/^\/api\/pin-images\/([^/]+)$/)
  if (imageRead) {
    void handlePinImageRead(req, res, imageRead[1]).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Could not load the pin image.' })
      }
    })
    return
  }

  if (SERVE_STATIC) {
    void serveStatic(req, res).catch(() => {
      if (!res.headersSent) {
        res.statusCode = 500
        res.end('Could not load the app.')
      }
    })
    return
  }

  sendJson(res, 404, { error: 'Not found.' })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Pins API listening on http://127.0.0.1:${PORT}`)
})
