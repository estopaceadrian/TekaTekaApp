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
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS pins (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      details TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      created_at TEXT NOT NULL
    );
  `)

  let columns = db.prepare(`PRAGMA table_info(pins)`).all() as Array<{ name: string }>
  if (!columns.some((column) => column.name === 'image_name')) {
    db.exec(`ALTER TABLE pins ADD COLUMN image_name TEXT`)
  }
  if (!columns.some((column) => column.name === 'upload_token_hash')) {
    db.exec(`ALTER TABLE pins ADD COLUMN upload_token_hash TEXT`)
  }
  if (!columns.some((column) => column.name === 'category')) {
    db.exec(`ALTER TABLE pins ADD COLUMN category TEXT NOT NULL DEFAULT 'other'`)
  }
  if (!columns.some((column) => column.name === 'author_id')) {
    db.exec(`ALTER TABLE pins ADD COLUMN author_id TEXT`)
  }
  if (!columns.some((column) => column.name === 'comments_closed')) {
    db.exec(`ALTER TABLE pins ADD COLUMN comments_closed INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columns.some((column) => column.name === 'hidden')) {
    db.exec(`ALTER TABLE pins ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0`)
  }
  if (!columns.some((column) => column.name === 'score')) {
    db.exec(`ALTER TABLE pins ADD COLUMN score INTEGER NOT NULL DEFAULT 3`)
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_admin INTEGER NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      pin_id TEXT NOT NULL,
      parent_id TEXT,
      author_id TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS reactions (
      user_id TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      emoji TEXT NOT NULL,
      PRIMARY KEY (user_id, target_type, target_id, emoji)
    );
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT NOT NULL,
      pin_id TEXT,
      comment_id TEXT,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open'
    );
  `)

  db.exec(`
    UPDATE pins
    SET comments_closed = 1
    WHERE lower(title || ' ' || details) LIKE '%checkpoint%'
       OR lower(title || ' ' || details) LIKE '%lto%';
  `)

  columns = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>
  if (!columns.some((column) => column.name === 'points')) {
    db.exec(`ALTER TABLE users ADD COLUMN points INTEGER NOT NULL DEFAULT 0`)
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS pin_confirmations (
      pin_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      week_bucket TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (pin_id, user_id, week_bucket)
    );
    CREATE TABLE IF NOT EXISTS user_badges (
      user_id TEXT NOT NULL,
      badge_id TEXT NOT NULL,
      earned_at TEXT NOT NULL,
      PRIMARY KEY (user_id, badge_id)
    );
    CREATE TABLE IF NOT EXISTS pin_votes (
      pin_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      value INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (pin_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS pin_changelog (
      id TEXT PRIMARY KEY,
      pin_id TEXT NOT NULL,
      title TEXT NOT NULL,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      visitor_id TEXT NOT NULL,
      user_id TEXT,
      properties TEXT NOT NULL,
      environment TEXT NOT NULL,
      simulated INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS idempotency_keys (
      actor_id TEXT NOT NULL,
      route TEXT NOT NULL,
      key TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      status INTEGER NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (actor_id, route, key)
    );
  `)

  db.exec(`CREATE INDEX IF NOT EXISTS pins_lat_lng ON pins(lat, lng)`)
  db.exec(`CREATE INDEX IF NOT EXISTS pins_hidden_lat_lng ON pins(hidden, lat, lng)`)
  const commentColumns = db.prepare(`PRAGMA table_info(comments)`).all() as Array<{ name: string }>
  if (!commentColumns.some((column) => column.name === 'image_name')) {
    db.exec(`ALTER TABLE comments ADD COLUMN image_name TEXT`)
  }

  db.exec(`CREATE INDEX IF NOT EXISTS comments_pin_id ON comments(pin_id, created_at, id)`)
  db.exec(
    `CREATE INDEX IF NOT EXISTS pin_confirmations_pin_week ON pin_confirmations(pin_id, week_bucket)`,
  )
  db.exec(`CREATE INDEX IF NOT EXISTS pin_changelog_lat_lng ON pin_changelog(lat, lng)`)
  db.exec(`CREATE INDEX IF NOT EXISTS pin_votes_pin_id ON pin_votes(pin_id)`)
  const userColumns = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string }>
  if (!userColumns.some((column) => column.name === 'google_sub')) {
    db.exec(`ALTER TABLE users ADD COLUMN google_sub TEXT`)
  }
  db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub ON users(google_sub)`)
  db.exec(`CREATE INDEX IF NOT EXISTS sessions_user_id ON sessions(user_id)`)
  db.exec(
    `CREATE INDEX IF NOT EXISTS analytics_events_name_visitor ON analytics_events(name, visitor_id)`,
  )
}

// Test files run in parallel processes and each one imports this module.
// Sharing data/pins.db there makes the migrations race ("database is locked"),
// so under `node --test` the shared handle is a private in-memory database.
export const db = openDatabase(process.env.NODE_TEST_CONTEXT ? ':memory:' : DEFAULT_DB_FILE)