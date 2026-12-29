import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type ServerResponse } from 'node:http'
import path from 'node:path'
import { requestPath, sendJson } from './core/http.ts'
import { handleAuthRequest } from './modules/auth/index.ts'
import { handleAdminRequest } from './modules/admin/routes.ts'
import { handlePinImageRead, handlePinImageUpload } from './modules/images/index.ts'
import { handlePinsRequest, pinsService } from './modules/pins/index.ts'
import { handlePinDetailsUpdate } from './modules/pins/update.ts'
import { parseAreaQuery } from './core/geo.ts'
import {
  handleLeaderboardRequest,
  handleRewardsRequest,
} from './modules/gamification/routes.ts'
import { handleSocialRequest } from './modules/social/routes.ts'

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

function safeDistPath(urlPath: string): string | null {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/')
  const relative = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '')
  const resolved = path.resolve(DIST_DIR, relative)
  if (resolved !== DIST_DIR && !resolved.startsWith(`${DIST_DIR}${path.sep}`)) {
    return null
  }
  return resolved
}

async function serveStatic(reqUrl: string, res: ServerResponse) {
  const requested = safeDistPath(reqUrl)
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

const server = createServer((req, res) => {
  const url = requestPath(req.url ?? '/')

  if (url === '/api/leaderboard') {
    void handleLeaderboardRequest(req, res)
    return
  }

  if (url === '/api/rewards') {
    void handleRewardsRequest(req, res)
    return
  }

  if (url === '/api/pin-changelog') {
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Use GET for the pin changelog.' })
      return
    }
    const area = parseAreaQuery(req.url ?? '/')
    if (typeof area === 'string') {
      sendJson(res, 400, { error: area })
      return
    }
    sendJson(res, 200, pinsService.listChangelog(area))
    return
  }

  if (url === '/api/pins') {
    void handlePinsRequest(req, res).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Could not save or load pins.' })
      }
    })
    return
  }

  const authRoute = url.match(/^\/api\/auth\/(login|register|logout|me)$/)
  if (authRoute) {
    void handleAuthRequest(req, res, authRoute[1] as 'login' | 'register' | 'logout' | 'me')
    return
  }

  const adminRoute = url.match(/^\/api\/admin\/(review-pins)$/)
  if (adminRoute) {
    void handleAdminRequest(req, res, adminRoute[1])
    return
  }

  const adminAction = url.match(/^\/api\/admin\/(hide-pin|hide-comment)\/([0-9a-f-]{36})$/)
  if (adminAction) {
    void handleAdminRequest(req, res, adminAction[1], adminAction[2])
    return
  }

  if (/^\/api\/pins\/[0-9a-f-]{36}\/(comments|reactions|confirmations|report|votes)$/.test(url)) {
    void handleSocialRequest(req, res, url)
    return
  }

  if (/^\/api\/comments\/[0-9a-f-]{36}\/(reactions|report)$/.test(url)) {
    void handleSocialRequest(req, res, url)
    return
  }

  const pinUpdate = url.match(/^\/api\/pins\/([0-9a-f-]{36})\/details$/)
  if (pinUpdate) {
    void handlePinDetailsUpdate(req, res, pinUpdate[1]).catch(() => {
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Could not update the pin.' })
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
    void serveStatic(req.url ?? '/', res).catch(() => {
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