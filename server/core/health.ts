import type { DatabaseSync } from 'node:sqlite'
import { db } from './db.ts'

export function healthStatus(database: DatabaseSync = db) {
  try {
    database.prepare('SELECT 1 AS ok').get()
    return { ok: true, db: true }
  } catch {
    return { ok: false, db: false }
  }
}
