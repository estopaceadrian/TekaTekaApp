import type { DatabaseSync } from 'node:sqlite'
import { isPinCategory } from '../../../shared/pins/categories.ts'
import { mentionsReviewTerms } from '../../../shared/pins/moderation.ts'
import { PIN_START_SCORE } from '../../../shared/pins/votes.ts'
import { db } from '../../core/db.ts'
import { areaBox, distanceKm, type AreaQuery } from '../../core/geo.ts'
import type { CreatedPin, NewPin, ReviewPin, SharedPin } from './types.ts'
import { createUploadToken, hashUploadToken } from './uploadToken.ts'

type PinRow = {
  id: string
  category: string
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
  imageName: string | null
  authorUsername: string | null
  authorId: string | null
  commentsClosed: number
  score: number
}

type UploadRow = {
  id: string
  imageName: string | null
  uploadTokenHash: string | null
  authorId: string | null
}

function isPinRow(row: unknown): row is PinRow {
  if (!row || typeof row !== 'object') return false
  const pin = row as Record<string, unknown>
  return (
    typeof pin.id === 'string' &&
    typeof pin.category === 'string' &&
    typeof pin.title === 'string' &&
    typeof pin.details === 'string' &&
    typeof pin.lat === 'number' &&
    typeof pin.lng === 'number' &&
    typeof pin.createdAt === 'string' &&
    (pin.imageName == null || typeof pin.imageName === 'string') &&
    (pin.authorUsername == null || typeof pin.authorUsername === 'string') &&
    (pin.authorId == null || typeof pin.authorId === 'string') &&
    typeof pin.commentsClosed === 'number' &&
    typeof pin.score === 'number'
  )
}

function isUploadRow(row: unknown): row is UploadRow {
  if (!row || typeof row !== 'object') return false
  const pin = row as Record<string, unknown>
  return (
    typeof pin.id === 'string' &&
    (pin.imageName == null || typeof pin.imageName === 'string') &&
    (pin.uploadTokenHash == null || typeof pin.uploadTokenHash === 'string') &&
    (pin.authorId == null || typeof pin.authorId === 'string')
  )
}

function toSharedPin(row: PinRow): SharedPin {
  const category = isPinCategory(row.category) ? row.category : 'other'
  return {
    id: row.id,
    category,
    title: row.title,
    details: row.details,
    lat: row.lat,
    lng: row.lng,
    createdAt: row.createdAt,
    imageUrl: row.imageName ? `/api/pin-images/${row.imageName}` : null,
    authorUsername: row.authorUsername,
    authorId: row.authorId,
    commentsClosed: row.commentsClosed === 1,
    score: row.score,
  }
}

const PIN_SELECT = `
  SELECT
    p.id,
    p.category,
    p.title,
    p.details,
    p.lat,
    p.lng,
    p.created_at AS createdAt,
    p.image_name AS imageName,
  u.username AS authorUsername,
  p.author_id AS authorId,
  p.comments_closed AS commentsClosed,
  p.score AS score
  FROM pins p
  LEFT JOIN users u ON u.id = p.author_id
`

export function createPinsRepository(database: DatabaseSync = db) {
  const listInAreaStatement = database.prepare(`
    ${PIN_SELECT}
    WHERE p.hidden = 0
      AND p.lat BETWEEN ? AND ?
      AND p.lng BETWEEN ? AND ?
    ORDER BY p.created_at DESC, p.id DESC
  `)

  const insertStatement = database.prepare(`
    INSERT INTO pins (
      id, title, details, lat, lng, created_at, image_name, upload_token_hash,
      category, author_id, comments_closed, hidden, score
    )
    VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 0, ?)
  `)

  const getStatement = database.prepare(`${PIN_SELECT} WHERE p.id = ? AND p.hidden = 0`)

  const getUploadStatement = database.prepare(`
    SELECT id, image_name AS imageName, upload_token_hash AS uploadTokenHash, author_id AS authorId
    FROM pins
    WHERE id = ? AND hidden = 0
  `)

  const setImageStatement = database.prepare(`
    UPDATE pins
    SET image_name = ?, upload_token_hash = NULL
    WHERE id = ? AND image_name IS NULL AND hidden = 0
  `)

  const reviewPinsStatement = database.prepare(`
    SELECT id, title, details, created_at AS createdAt, comments_closed AS commentsClosed
    FROM pins
    WHERE lower(title || ' ' || details) LIKE '%checkpoint%'
       OR lower(title || ' ' || details) LIKE '%lto%'
    ORDER BY created_at DESC, id DESC
  `)

  const hidePinStatement = database.prepare(`UPDATE pins SET hidden = 1 WHERE id = ?`)
  const getScoreStatement = database.prepare(`
    SELECT id, title, lat, lng, score, author_id AS authorId, hidden
    FROM pins
    WHERE id = ?
  `)
  const setScoreStatement = database.prepare(`UPDATE pins SET score = ? WHERE id = ? AND hidden = 0`)
  const updateDetailsStatement = database.prepare(`
    UPDATE pins
    SET details = ?, comments_closed = ?
    WHERE id = ? AND hidden = 0
  `)
  const insertChangelogStatement = database.prepare(`
    INSERT INTO pin_changelog (id, pin_id, title, lat, lng, reason, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const listChangelogStatement = database.prepare(`
    SELECT id, pin_id AS pinId, title, lat, lng, reason, created_at AS createdAt
    FROM pin_changelog
    WHERE lat BETWEEN ? AND ?
      AND lng BETWEEN ? AND ?
    ORDER BY created_at DESC, id DESC
  `)
  const confirmCountStatement = database.prepare(`
    SELECT COUNT(*) AS count
    FROM pin_confirmations
    WHERE pin_id = ? AND week_bucket = ?
  `)

  return {
    listInArea(area: AreaQuery): SharedPin[] {
      const box = areaBox(area)
      const rows = listInAreaStatement.all(
        box.minLat,
        box.maxLat,
        box.minLng,
        box.maxLng,
      )
      if (!rows.every(isPinRow)) {
        throw new Error('Pins database returned an unexpected row.')
      }

      return rows
        .map(toSharedPin)
        .filter((pin) => distanceKm(area, pin) <= area.radiusKm)
    },

    getById(id: string): SharedPin | null {
      const row = getStatement.get(id)
      if (row == null) return null
      if (!isPinRow(row)) {
        throw new Error('Pins database returned an unexpected row.')
      }
      return toSharedPin(row)
    },

    getUploadAuth(id: string): UploadRow | null {
      const row = getUploadStatement.get(id)
      if (row == null) return null
      if (!isUploadRow(row)) {
        throw new Error('Pins database returned an unexpected row.')
      }
      return row
    },

    insert(input: NewPin, authorId: string): CreatedPin {
      const uploadToken = createUploadToken()
      const commentsClosed = mentionsReviewTerms(input.title, input.details) ? 1 : 0
      const pin: CreatedPin = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        imageUrl: null,
        authorUsername: null,
        authorId,
        commentsClosed: commentsClosed === 1,
        score: PIN_START_SCORE,
        uploadToken,
      }

      insertStatement.run(
        pin.id,
        pin.title,
        pin.details,
        pin.lat,
        pin.lng,
        pin.createdAt,
        hashUploadToken(uploadToken),
        pin.category,
        authorId,
        commentsClosed,
        PIN_START_SCORE,
      )

      return { ...this.getById(pin.id)!, uploadToken }
    },

    setImageName(id: string, imageName: string): SharedPin | null {
      const result = setImageStatement.run(imageName, id)
      if (result.changes === 0) return null
      return this.getById(id)
    },

    listReviewPins(): ReviewPin[] {
      const rows = reviewPinsStatement.all() as Array<{
        id: string
        title: string
        details: string
        createdAt: string
        commentsClosed: number
      }>
      return rows.map((row) => ({
        id: row.id,
        title: row.title,
        details: row.details,
        createdAt: row.createdAt,
        commentsClosed: row.commentsClosed === 1,
      }))
    },

    hide(id: string) {
      hidePinStatement.run(id)
    },

    getVoteTarget(id: string) {
      return getScoreStatement.get(id) as
        | {
            id: string
            title: string
            lat: number
            lng: number
            score: number
            authorId: string | null
            hidden: number
          }
        | undefined
    },

    setScore(id: string, score: number) {
      setScoreStatement.run(score, id)
    },

    updateDetails(id: string, details: string, commentsClosed: boolean) {
      const result = updateDetailsStatement.run(details, commentsClosed ? 1 : 0, id)
      if (result.changes === 0) return null
      return this.getById(id)
    },

    addChangelog(
      pin: { id: string; title: string; lat: number; lng: number },
      reason: string,
      createdAt: string,
    ) {
      insertChangelogStatement.run(
        crypto.randomUUID(),
        pin.id,
        pin.title,
        pin.lat,
        pin.lng,
        reason,
        createdAt,
      )
    },

    confirmCountThisWeek(pinId: string, weekBucket: string) {
      const row = confirmCountStatement.get(pinId, weekBucket) as { count: number }
      return row.count
    },

    confirmCountsThisWeek(pinIds: string[], weekBucket: string) {
      const counts = new Map<string, number>()
      if (pinIds.length === 0) return counts
      const placeholders = pinIds.map(() => '?').join(', ')
      const rows = database
        .prepare(
          `SELECT pin_id AS pinId, COUNT(*) AS count
           FROM pin_confirmations
           WHERE week_bucket = ? AND pin_id IN (${placeholders})
           GROUP BY pin_id`,
        )
        .all(weekBucket, ...pinIds) as Array<{ pinId: string; count: number }>
      for (const row of rows) counts.set(row.pinId, row.count)
      return counts
    },

    listChangelog(area: AreaQuery) {
      const box = areaBox(area)
      const rows = listChangelogStatement.all(
        box.minLat,
        box.maxLat,
        box.minLng,
        box.maxLng,
      ) as Array<{
        id: string
        pinId: string
        title: string
        lat: number
        lng: number
        reason: string
        createdAt: string
      }>
      return rows
        .filter((entry) => distanceKm(area, entry) <= area.radiusKm)
        .slice(0, 40)
    },
  }
}

export type PinsRepository = ReturnType<typeof createPinsRepository>