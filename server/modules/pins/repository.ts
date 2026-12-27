import type { DatabaseSync } from 'node:sqlite'
import { db } from '../../core/db.ts'
import { areaBox, distanceKm, type AreaQuery } from '../../core/geo.ts'
import type { NewPin, SharedPin } from './types.ts'

type PinRow = {
  id: string
  title: string
  details: string
  lat: number
  lng: number
  createdAt: string
  imageName: string | null
}

function isPinRow(row: unknown): row is PinRow {
  if (!row || typeof row !== 'object') return false
  const pin = row as Record<string, unknown>
  return (
    typeof pin.id === 'string' &&
    typeof pin.title === 'string' &&
    typeof pin.details === 'string' &&
    typeof pin.lat === 'number' &&
    typeof pin.lng === 'number' &&
    typeof pin.createdAt === 'string' &&
    (pin.imageName == null || typeof pin.imageName === 'string')
  )
}

function toSharedPin(row: PinRow): SharedPin {
  return {
    id: row.id,
    title: row.title,
    details: row.details,
    lat: row.lat,
    lng: row.lng,
    createdAt: row.createdAt,
    imageUrl: row.imageName ? `/api/pin-images/${row.imageName}` : null,
  }
}

export function createPinsRepository(database: DatabaseSync = db) {
  const listInAreaStatement = database.prepare(`
    SELECT id, title, details, lat, lng, created_at AS createdAt, image_name AS imageName
    FROM pins
    WHERE lat BETWEEN ? AND ?
      AND lng BETWEEN ? AND ?
    ORDER BY created_at DESC, id DESC
  `)

  const insertStatement = database.prepare(`
    INSERT INTO pins (id, title, details, lat, lng, created_at, image_name)
    VALUES (?, ?, ?, ?, ?, ?, NULL)
  `)

  const getStatement = database.prepare(`
    SELECT id, title, details, lat, lng, created_at AS createdAt, image_name AS imageName
    FROM pins
    WHERE id = ?
  `)

  const setImageStatement = database.prepare(`
    UPDATE pins
    SET image_name = ?
    WHERE id = ?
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

    insert(input: NewPin): SharedPin {
      const pin: SharedPin = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        imageUrl: null,
      }

      insertStatement.run(
        pin.id,
        pin.title,
        pin.details,
        pin.lat,
        pin.lng,
        pin.createdAt,
      )

      return pin
    },

    setImageName(id: string, imageName: string): SharedPin | null {
      const result = setImageStatement.run(imageName, id)
      if (result.changes === 0) return null
      return this.getById(id)
    },
  }
}

export type PinsRepository = ReturnType<typeof createPinsRepository>
