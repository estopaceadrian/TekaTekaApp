import { mkdir, readFile, writeFile } from 'node:fs/promises'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import type { Plugin } from 'vite'

export type SharedPin = {
  id: string
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
}

const PINS_FILE = path.resolve('data/pins.json')
const MAX_TITLE = 80
const MAX_DETAILS = 500

async function readPins(): Promise<SharedPin[]> {
  try {
    const raw = await readFile(PINS_FILE, 'utf8')
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as SharedPin[]) : []
  } catch {
    return []
  }
}

async function writePins(pins: SharedPin[]) {
  await mkdir(path.dirname(PINS_FILE), { recursive: true })
  await writeFile(PINS_FILE, `${JSON.stringify(pins, null, 2)}\n`)
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => {
      chunks.push(chunk)
    })
    req.on('end', () => {
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', reject)
  })
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function parseNewPin(raw: string): Omit<SharedPin, 'id' | 'createdAt'> | string {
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

async function handlePinsRequest(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'GET') {
    sendJson(res, 200, await readPins())
    return
  }

  if (req.method === 'POST') {
    const parsed = parseNewPin(await readBody(req))
    if (typeof parsed === 'string') {
      sendJson(res, 400, { error: parsed })
      return
    }

    const pins = await readPins()
    const pin: SharedPin = {
      ...parsed,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }
    pins.unshift(pin)
    await writePins(pins)
    sendJson(res, 201, pin)
    return
  }

  sendJson(res, 405, { error: 'Use GET or POST for pins.' })
}

function attachPinsApi(server: {
  middlewares: {
    use: (
      path: string,
      handler: (req: IncomingMessage, res: ServerResponse) => void,
    ) => void
  }
}) {
  server.middlewares.use('/api/pins', (req, res) => {
    void handlePinsRequest(req, res).catch(() => {
      sendJson(res, 500, { error: 'Could not save or load pins.' })
    })
  })
}

export function pinsApi(): Plugin {
  return {
    name: 'tekateka-pins-api',
    configureServer: attachPinsApi,
    configurePreviewServer: attachPinsApi,
  }
}
