import type { DatabaseSync } from 'node:sqlite'
import { isPinCategory } from '../../../shared/pins/categories.ts'
import { mentionsReviewTerms } from '../../../shared/pins/moderation.ts'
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
    typeof pin.commentsClosed === 'number'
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
  p.comments_closed AS commentsClosed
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
      category, author_id, comments_closed, hidden
    )
    VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, 0)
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
  }
}

export type PinsRepository = ReturnType<typeof createPinsRepository>