import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer, type ServerResponse } from 'node:http'
import path from 'node:path'
import {
  beginRequest,
  bindCors,
  endRequest,
  handleOptions,
  healthStatus,
  metricsSnapshot,
  requestPath,
  sendJson,
} from './core/index.ts'
import { handleAnalyticsRequest, analytics } from './modules/analytics/index.ts'
import { handleAuthRequest } from './modules/auth/index.ts'
import { handleAdminRequest } from './modules/admin/index.ts'
import { handlePinImageRead, handlePinImageUpload } from './modules/images/index.ts'
import {
  handlePinChangelogRequest,
  handlePinDetailsUpdate,
  handlePinsRequest,
} from './modules/pins/index.ts'
import {
  handleLeaderboardRequest,
  handleRewardsRequest,
} from './modules/gamification/index.ts'
import { handleCommentImageUpload, handleSocialRequest } from './modules/social/index.ts'

function loadLocalEnv() {
  if (!existsSync('.env')) return
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (!match || process.env[match[1]] != null) continue
    process.env[match[1]] = match[2]
  }
}

loadLocalEnv()

function captureServerError(route: string, message: string) {
  try {
    analytics.capture({
      name: 'server_error',
      visitorId: 'server_api',
      properties: { message, route, status: 500 },
      environment: process.env.NODE_ENV === 'production' ? 'prod' : 'dev',
    })
  } catch {
    // Error capture must not take down the API.
  }
}

function runRoute(
  promise: Promise<unknown>,
  res: ServerResponse,
  route: string,
  message: string,
) {
  void promise.catch(() => {
    captureServerError(route, message)
    if (!res.headersSent) {
      sendJson(res, 500, { error: message })
    }
  })
}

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
  const started = Date.now()
  beginRequest()
  res.on('finish', () => {
    endRequest(res.statusCode, Date.now() - started)
  })
  bindCors(req, res)
  const url = requestPath(req.url ?? '/')

  if (url === '/api/health') {
    if (handleOptions(req, res)) return
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Use GET for health.' })
      return
    }
    const health = healthStatus()
    sendJson(res, health.ok ? 200 : 503, health)
    return
  }

  if (url === '/api/metrics') {
    if (handleOptions(req, res)) return
    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'Use GET for metrics.' })
      return
    }
    sendJson(res, 200, metricsSnapshot())
    return
  }

  if (url === '/api/events' || url === '/api/funnel' || url === '/api/errors') {
    const action = url === '/api/funnel' ? 'funnel' : url === '/api/errors' ? 'errors' : 'events'
    runRoute(
      handleAnalyticsRequest(req, res, action),
      res,
      url,
      action === 'funnel'
        ? 'Could not load the funnel.'
        : action === 'errors'
          ? 'Could not load errors.'
          : 'Could not save the event.',
    )
    return
  }

  if (url === '/api/leaderboard') {
    runRoute(handleLeaderboardRequest(req, res), res, '/api/leaderboard', 'Could not load the weekly board.')
    return
  }

  if (url === '/api/rewards') {
    runRoute(handleRewardsRequest(req, res), res, '/api/rewards', 'Could not load rewards.')
    return
  }

  if (url === '/api/pin-changelog') {
    runRoute(handlePinChangelogRequest(req, res), res, '/api/pin-changelog', 'Could not load the changelog.')
    return
  }

  if (url === '/api/pins') {
    runRoute(handlePinsRequest(req, res), res, '/api/pins', 'Could not save or load pins.')
    return
  }

  const authRoute = url.match(/^\/api\/auth\/(login|register|logout|me)$/)
  if (authRoute) {
    runRoute(
      handleAuthRequest(req, res, authRoute[1] as 'login' | 'register' | 'logout' | 'me'),
      res,
      `/api/auth/${authRoute[1]}`,
      'Could not sign in.',
    )
    return
  }

  const adminRoute = url.match(/^\/api\/admin\/(review-pins)$/)
  if (adminRoute) {
    runRoute(handleAdminRequest(req, res, adminRoute[1]), res, '/api/admin/review-pins', 'Something went wrong.')
    return
  }

  const adminAction = url.match(/^\/api\/admin\/(hide-pin|hide-comment)\/([0-9a-f-]{36})$/)
  if (adminAction) {
    runRoute(
      handleAdminRequest(req, res, adminAction[1], adminAction[2]),
      res,
      `/api/admin/${adminAction[1]}/:id`,
      'Something went wrong.',
    )
    return
  }

  if (/^\/api\/pins\/[0-9a-f-]{36}\/(comments|reactions|confirmations|report|votes)$/.test(url)) {
    runRoute(handleSocialRequest(req, res, url), res, '/api/pins/:id/social', 'Something went wrong.')
    return
  }

  if (/^\/api\/comments\/[0-9a-f-]{36}\/(reactions|report)$/.test(url)) {
    runRoute(handleSocialRequest(req, res, url), res, '/api/comments/:id/social', 'Something went wrong.')
    return
  }

  const commentImageUpload = url.match(/^\/api\/comments\/([0-9a-f-]{36})\/image$/)
  if (commentImageUpload) {
    runRoute(
      handleCommentImageUpload(req, res, commentImageUpload[1]),
      res,
      '/api/comments/:id/image',
      'Could not save the comment image.',
    )
    return
  }

  const pinUpdate = url.match(/^\/api\/pins\/([0-9a-f-]{36})\/details$/)
  if (pinUpdate) {
    runRoute(
      handlePinDetailsUpdate(req, res, pinUpdate[1]),
      res,
      '/api/pins/:id/details',
      'Could not update the pin.',
    )
    return
  }

  const imageUpload = url.match(/^\/api\/pins\/([0-9a-f-]{36})\/image$/)
  if (imageUpload) {
    runRoute(
      handlePinImageUpload(req, res, imageUpload[1]),
      res,
      '/api/pins/:id/image',
      'Could not save the pin image.',
    )
    return
  }

  const imageRead = url.match(/^\/api\/(?:pin|comment)-images\/([^/]+)$/)
  if (imageRead) {
    runRoute(
      handlePinImageRead(req, res, imageRead[1]),
      res,
      '/api/pin-images/:name',
      'Could not load the image.',
    )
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

server.requestTimeout = 15_000
server.headersTimeout = 16_000
server.timeout = 20_000

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Pins API listening on http://127.0.0.1:${PORT}`)
})