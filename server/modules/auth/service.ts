import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import type { UserBadge } from '../../../shared/gamification/badges.ts'
import { createAuthRepository } from './repository.ts'

export class AuthError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export type PublicUser = {
  id: string
  username: string
  isAdmin: boolean
  points: number
  badges: UserBadge[]
}

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 32).toString('hex')
}

function toPublic(
  user: {
    id: string
    username: string
    isAdmin: boolean
    points: number
  },
  badges: UserBadge[] = [],
): PublicUser {
  return {
    id: user.id,
    username: user.username,
    isAdmin: user.isAdmin,
    points: user.points,
    badges,
  }
}

export function createAuthService(database: DatabaseSync) {
  const repo = createAuthRepository(database)

  function createSession(userId: string): string {
    const token = randomBytes(32).toString('hex')
    repo.addSession(token, userId, new Date(Date.now() + 7 * 86_400_000).toISOString())
    return token
  }

  return {
    register(username: string, password: string): string {
      if (!/^\w{3,20}$/.test(username) || password.length < 8) {
        throw new AuthError(400, 'Use a 3-20 character username and a password of 8 or more.')
      }
      if (repo.userByName(username)) {
        throw new AuthError(409, 'Username is taken.')
      }
      const id = randomUUID()
      const salt = randomBytes(16).toString('hex')
      const adminUsername = process.env.ADMIN_USERNAME?.trim()
      const isAdmin = Boolean(adminUsername && username === adminUsername)
      repo.addUser(id, username, `${salt}:${hashPassword(password, salt)}`, isAdmin)
      return createSession(id)
    },

    login(username: string, password: string): string {
      const user = repo.userByName(username)
      const [salt, stored] = user?.passwordHash.split(':') ?? []
      if (!user || !salt || !stored) {
        throw new AuthError(401, 'Wrong username or password.')
      }
      const actual = Buffer.from(hashPassword(password, salt), 'hex')
      const expected = Buffer.from(stored, 'hex')
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
        throw new AuthError(401, 'Wrong username or password.')
      }
      return createSession(user.id)
    },

    logout(token: string) {
      if (token) repo.removeSession(token)
    },

    userForToken(
      token: string,
      now = new Date(),
      badgesFor?: (userId: string, username: string) => UserBadge[],
    ): PublicUser | null {
      if (!token) return null
      const user = repo.sessionUser(token, now.toISOString())
      if (!user) return null
      const badges = badgesFor ? badgesFor(user.id, user.username) : []
      return toPublic(user, badges)
    },

    requireUser(
      token: string,
      badgesFor?: (userId: string, username: string) => UserBadge[],
    ): PublicUser {
      const user = this.userForToken(token, new Date(), badgesFor)
      if (!user) throw new AuthError(401, 'Log in first.')
      return user
    },

    requireAdmin(
      token: string,
      badgesFor?: (userId: string, username: string) => UserBadge[],
    ): PublicUser {
      const user = this.requireUser(token, badgesFor)
      if (!user.isAdmin) throw new AuthError(403, 'Admin access only.')
      return user
    },
  }
}

export type AuthService = ReturnType<typeof createAuthService>