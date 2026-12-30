import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { DatabaseSync } from 'node:sqlite'
import { IDEMPOTENCY_TTL_MS } from '../../shared/config.ts'
import { db } from './db.ts'
import { sendJson } from './http.ts'

const KEY_RE = /^[0-9a-zA-Z_-]{8,80}$/

export type IdempotentResult = {
  status: number
  body: unknown
  replayed: boolean
}

export function readIdempotencyKey(req: IncomingMessage): string | null {
  const raw = req.headers['idempotency-key']
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!value || !KEY_RE.test(value)) return null
  return value
}

export function fingerprintBody(value: string | Buffer): string {
  return createHash('sha256').update(value).digest('hex')
}

export function createIdempotencyStore(database: DatabaseSync) {
  const lookup = database.prepare(`
    SELECT fingerprint, status, body
    FROM idempotency_keys
    WHERE actor_id = ? AND route = ? AND key = ?
  `)
  const insert = database.prepare(`
    INSERT INTO idempotency_keys (actor_id, route, key, fingerprint, status, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const purge = database.prepare(`DELETE FROM idempotency_keys WHERE created_at < ?`)

  return {
    replay(
      actorId: string,
      route: string,
      key: string,
      fingerprint: string,
    ): IdempotentResult | 'mismatch' | null {
      const row = lookup.get(actorId, route, key) as
        | { fingerprint: string; status: number; body: string }
        | undefined
      if (!row) return null
      if (row.fingerprint !== fingerprint) return 'mismatch'
      return {
        status: row.status,
        body: JSON.parse(row.body) as unknown,
        replayed: true,
      }
    },

    remember(
      actorId: string,
      route: string,
      key: string,
      fingerprint: string,
      status: number,
      body: unknown,
      now = new Date(),
    ) {
      if (status >= 500) return
      purge.run(new Date(now.getTime() - IDEMPOTENCY_TTL_MS).toISOString())
      try {
        insert.run(
          actorId,
          route,
          key,
          fingerprint,
          status,
          JSON.stringify(body),
          now.toISOString(),
        )
      } catch (error) {
        if (!(error instanceof Error) || !/UNIQUE/.test(error.message)) throw error
      }
    },
  }
}

export type IdempotencyStore = ReturnType<typeof createIdempotencyStore>

export const idempotency = createIdempotencyStore(db)

export function runIdempotent(
  store: IdempotencyStore,
  input: {
    actorId: string
    route: string
    key: string | null
    fingerprint: string
    work: () => { status: number; body: unknown }
  },
): IdempotentResult {
  if (input.key) {
    const replayed = store.replay(input.actorId, input.route, input.key, input.fingerprint)
    if (replayed === 'mismatch') {
      return {
        status: 409,
        body: { error: 'This request key was already used.' },
        replayed: true,
      }
    }
    if (replayed) return replayed
  }

  const result = input.work()
  if (input.key) {
    store.remember(
      input.actorId,
      input.route,
      input.key,
      input.fingerprint,
      result.status,
      result.body,
    )
  }
  return { ...result, replayed: false }
}

export function replayIdempotent(
  req: IncomingMessage,
  res: ServerResponse,
  actorId: string,
  route: string,
  fingerprint: string,
): boolean {
  const key = readIdempotencyKey(req)
  if (!key) return false
  const replayed = idempotency.replay(actorId, route, key, fingerprint)
  if (!replayed) return false
  if (replayed === 'mismatch') {
    sendJson(res, 409, { error: 'This request key was already used.' })
    return true
  }
  sendJson(res, replayed.status, replayed.body)
  return true
}

export function sendIdempotent(
  req: IncomingMessage,
  res: ServerResponse,
  actorId: string,
  route: string,
  fingerprint: string,
  work: () => { status: number; body: unknown },
) {
  const result = runIdempotent(idempotency, {
    actorId,
    route,
    key: readIdempotencyKey(req),
    fingerprint,
    work,
  })
  sendJson(res, result.status, result.body)
  return result
}
