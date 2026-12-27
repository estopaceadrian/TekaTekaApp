import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const DATA_DIR = path.resolve('data')
export const DEFAULT_DB_FILE = path.join(DATA_DIR, 'pins.db')

export function openDatabase(file = DEFAULT_DB_FILE): DatabaseSync {
  mkdirSync(path.dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  migrate(db)
  return db
}

export function migrate(db: DatabaseSync) {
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
}

export const db = openDatabase()
