import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { areaBox, distanceKm } from './geo.ts'
import type { NewPin, SharedPin } from './pins.ts'

const DATA_DIR = path.resolve('data')
const DB_FILE = path.join(DATA_DIR, 'pins.db')

mkdirSync(DATA_DIR, { recursive: true })

const db = new DatabaseSync(DB_FILE)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS pins (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    details TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    created_at TEXT NOT NULL
  );
`)

const columns = db.prepare(`PRAGMA table_info(pins)`).all() as Array<{ name: string }>
if (!columns.some((column) => column.name === 'image_name')) {
  db.exec(`ALTER TABLE pins ADD COLUMN image_name TEXT`)
}

db.exec(`CREATE INDEX IF NOT EXISTS pins_lat_lng ON pins(lat, lng)`)

const listInAreaStatement = db.prepare(`
  SELECT id, title, details, lat, lng, created_at AS createdAt, image_name AS imageName
  FROM pins
  WHERE lat BETWEEN ? AND ?
    AND lng BETWEEN ? AND ?
  ORDER BY created_at DESC, id DESC
`)

const insertStatement = db.prepare(`
  INSERT INTO pins (id, title, details, lat, lng, created_at, image_name)
  VALUES (?, ?, ?, ?, ?, ?, NULL)
`)

const getStatement = db.prepare(`
  SELECT id, title, details, lat, lng, created_at AS createdAt, image_name AS imageName
  FROM pins
  WHERE id = ?
`)

const setImageStatement = db.prepare(`
  UPDATE pins
  SET image_name = ?
  WHERE id = ?
`)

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

export function listPins(area: {
  lat: number
  lng: number
  radiusKm: number
}): SharedPin[] {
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
}

export function getPin(id: string): SharedPin | null {
  const row = getStatement.get(id)
  if (row == null) return null
  if (!isPinRow(row)) {
    throw new Error('Pins database returned an unexpected row.')
  }
  return toSharedPin(row)
}

export function insertPin(input: NewPin): SharedPin {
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
}

export function setPinImage(id: string, imageName: string): SharedPin | null {
  const result = setImageStatement.run(imageName, id)
  if (result.changes === 0) return null
  return getPin(id)
}
