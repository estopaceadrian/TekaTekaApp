import type { DatabaseSync } from 'node:sqlite'

export type UserRow = {
  id: string
  username: string
  passwordHash: string
  isAdmin: boolean
  points: number
}

export function createAuthRepository(database: DatabaseSync) {
  const insertUser = database.prepare(`
    INSERT INTO users (id, username, password_hash, is_admin)
    VALUES (?, ?, ?, ?)
  `)
  const userByName = database.prepare(`
    SELECT id, username, password_hash AS passwordHash, is_admin AS isAdmin, points
    FROM users
    WHERE username = ?
  `)
  const userById = database.prepare(`
    SELECT id, username, password_hash AS passwordHash, is_admin AS isAdmin, points
    FROM users
    WHERE id = ?
  `)
  const insertSession = database.prepare(`
    INSERT INTO sessions (token, user_id, expires_at)
    VALUES (?, ?, ?)
  `)
  const sessionUser = database.prepare(`
    SELECT u.id, u.username, u.password_hash AS passwordHash, u.is_admin AS isAdmin, u.points
    FROM sessions s
    JOIN users u ON u.id = s.user_id
  WHERE s.token = ? AND s.expires_at > ?
  `)
  const removeSession = database.prepare(`DELETE FROM sessions WHERE token = ?`)

  return {
    addUser(id: string, username: string, passwordHash: string, isAdmin = false) {
      insertUser.run(id, username, passwordHash, isAdmin ? 1 : 0)
    },

    userByName(username: string): UserRow | null {
      const row = userByName.get(username)
      if (!row || typeof row !== 'object') return null
      const user = row as Record<string, unknown>
      if (typeof user.id !== 'string' || typeof user.username !== 'string') return null
      return {
        id: user.id,
        username: user.username,
        passwordHash: String(user.passwordHash),
        isAdmin: user.isAdmin === 1 || user.isAdmin === true,
        points: Number(user.points) || 0,
      }
    },

    userById(id: string): UserRow | null {
      const row = userById.get(id)
      if (!row || typeof row !== 'object') return null
      const user = row as Record<string, unknown>
      if (typeof user.id !== 'string' || typeof user.username !== 'string') return null
      return {
        id: user.id,
        username: user.username,
        passwordHash: String(user.passwordHash),
        isAdmin: user.isAdmin === 1 || user.isAdmin === true,
        points: Number(user.points) || 0,
      }
    },

    addSession(token: string, userId: string, expiresAt: string) {
      insertSession.run(token, userId, expiresAt)
    },

    sessionUser(token: string, now: string): UserRow | null {
      const row = sessionUser.get(token, now)
      if (!row || typeof row !== 'object') return null
      const user = row as Record<string, unknown>
      if (typeof user.id !== 'string' || typeof user.username !== 'string') return null
      return {
        id: user.id,
        username: user.username,
        passwordHash: String(user.passwordHash),
        isAdmin: user.isAdmin === 1 || user.isAdmin === true,
        points: Number(user.points) || 0,
      }
    },

    removeSession(token: string) {
      removeSession.run(token)
    },
  }
}

export type AuthRepository = ReturnType<typeof createAuthRepository>